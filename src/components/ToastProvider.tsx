import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

import { prepareLiveRegions } from '../lib/announce.js'
import type { StatusTone } from '../lib/tones.js'
import { cn } from '../lib/utils.js'
import { Toast } from './ui/velocity-toast.js'

import { ToastBehindContext, ToastContext, ToastInsetContext, ToastRegionContext } from './toast-context.js'
import type { ShowToast, ToastMessage } from './toast-context.js'

/** Beyond this, the oldest waiting toasts are dropped: a burst must not take minutes to read out. */
const MAX_WAITING = 6


/** A toast waiting its turn: its tone `neutral` where it was given none. */
interface QueuedToast extends Omit<ToastMessage, 'tone'> {
  id: number
  tone: StatusTone
}

function displayTime(toast: QueuedToast, waiting: number): number {
  // What went wrong: the time to read it, and to act on it.
  if (toast.tone === 'danger') return 8000
  // Something to do from it: the time to read it and reach its action, others waiting or not.
  if (toast.action) return 6000
  // Others are waiting behind it: move along faster.
  return waiting > 0 ? 2500 : 4000
}

/** The props of `ToastProvider`. */
export interface ToastProviderProps {
  /**
   * Classes of the toast's frame, to move it: above a bar fixed at the bottom of a page
   * (`bottom-20`), for instance.
   */
  wrapperClassName?: string
  children: ReactNode
}

/**
 * Toasts are shown one at a time, each for its full time. Two things happening
 * at once (an action's result and the event it caused) are shown one after the
 * other rather than the second replacing the first; those that wait show as edges behind it.
 *
 * Bottom centre: where pages put no control. Bottom right is where the buttons
 * that save and the paging of tables are; top right, the date ranges and the
 * exports.
 */
export function ToastProvider({ wrapperClassName, children }: ToastProviderProps) {
  const [queue, setQueue] = useState<QueuedToast[]>([])
  // The toast shown, once dismissed: it leaves, its exit played, before the next one comes.
  const [leaving, setLeaving] = useState<number | null>(null)
  const nextId = useRef(0)

  /** The toast on the page, being read: one that comes never takes it away. */
  const reading = useRef<number | undefined>(undefined)

  const show = useCallback<ShowToast>(({ tone = 'neutral', ...message }) => {
    nextId.current += 1
    const toast = { ...message, tone, id: nextId.current }
    setQueue((waiting) => {
      const [first, ...behind] = waiting
      if (first === undefined || first.id !== reading.current) return [...waiting, toast].slice(-MAX_WAITING)
      return [first, ...[...behind, toast].slice(1 - MAX_WAITING)]
    })
  }, [])

  const current = queue[0]
  useEffect(() => {
    reading.current = current?.id
  }, [current?.id])

  // The live regions what a control says is said in (announce.ts: "Copied", "3 unsaved changes"), there before the
  // first words: words put in a region as it is made are missed by some screen readers. A toast is said in its frame.
  useEffect(() => {
    prepareLiveRegions()
  }, [])

  // Lifted above what sits at the bottom of the page, as long as it is there.
  const [insets, setInsets] = useState<Record<string, number>>({})
  const setInset = useCallback((key: string, inset: number) => {
    setInsets((now) => (now[key] === inset ? now : { ...now, [key]: inset }))
  }, [])
  const lift = Math.max(0, ...Object.values(insets))
  const urgent = current?.tone === 'danger'
  const toast = current && (
    <Toast
      key={current.id}
      open={leaving !== current.id}
      onDismiss={() => setLeaving(current.id)}
      onExitComplete={() => {
        setQueue((waiting) => waiting.filter((toast) => toast.id !== current.id))
        setLeaving(null)
      }}
      title={current.title}
      description={current.description}
      action={current.action}
      tone={current.tone}
      position="bottom-center"
      // The frame stays above the page while a page changes, as every layer over it (over-page, motion.css).
      wrapperClassName={cn('over-page motion-safe:transition-[margin-bottom] motion-safe:duration-300 motion-safe:ease-soft', wrapperClassName)}
      wrapperStyle={lift ? { marginBottom: lift } : undefined}
      duration={displayTime(current, queue.length - 1)}
    />
  )

  return (
    <ToastContext.Provider value={show}>
      <ToastInsetContext.Provider value={setInset}>{children}</ToastInsetContext.Provider>
      {/* The live regions the toasts are said in, there from the start: a toast put in a region made with it is missed
          by some screen readers. Politely, or at once for what went wrong. */}
      <ToastRegionContext.Provider value={true}>
        <ToastBehindContext.Provider value={queue.length - 1}>
          <div role="status">{current && !urgent && toast}</div>
          <div role="alert">{current && urgent && toast}</div>
        </ToastBehindContext.Provider>
      </ToastRegionContext.Provider>
    </ToastContext.Provider>
  )
}
