import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

import { prepareLiveRegions } from '../lib/announce.js'
import { leftToFields } from '../lib/foot.js'
import type { StatusTone } from '../lib/tones.js'
import { cn } from '../lib/utils.js'
import { UndoToast } from './ui/undo-toast.js'
import { Toast } from './ui/velocity-toast.js'

import { ToastBehindContext, ToastContext, ToastFieldsContext, ToastInsetContext, ToastRegionContext, UndoContext } from './toast-context.js'
import type { ShowToast, ToastMessage, UndoOffer } from './toast-context.js'

/** Beyond this, the oldest waiting toasts are dropped: a burst must not take minutes to read out. */
const MAX_WAITING = 6


/** A toast waiting its turn: its tone `neutral` where it was given none. */
interface QueuedToast extends Omit<ToastMessage, 'tone'> {
  id: number
  tone: StatusTone
}

/** A removal offered to be undone: on the page, or leaving it. */
interface Offered extends UndoOffer {
  id: number
  open: boolean
}

/** Between the toast that undoes and the one above it, in pixels. */
const APART = 12

function displayTime(toast: QueuedToast, waiting: number): number {
  // What went wrong: the time to read it, and to act on it.
  if (toast.tone === 'danger') return 8000
  // Something to do from it: the time to read it and reach its action, others waiting or not.
  if (toast.action) return 6000
  // Others are waiting behind it: move along faster.
  return waiting > 0 ? 2500 : 4000
}

/**
 * Keeps the toasts off what is written in (`useClearOfToasts`): how much of the foot they leave to it, read where it stands as
 * one comes (`read`, called with it: it comes in its place, and does not glide there), and as long as one is *showing*, since a
 * field grows with its text and goes down with an answer that is written.
 */
function useFieldsKept(lift: number, above: number, showing: boolean) {
  const foot = useRef<HTMLDivElement>(null)
  const [fields, setFields] = useState<readonly HTMLElement[]>([])
  const [left, setLeft] = useState(0)
  const now = useRef({ fields, lift, above })

  const keep = useCallback((field: HTMLElement) => {
    setFields((kept) => [...kept, field])
    return () => setFields((kept) => kept.filter((each) => each !== field))
  }, [])
  const read = useCallback(() => {
    if (foot.current) setLeft(leftToFields(now.current.fields, foot.current.getBoundingClientRect(), now.current))
  }, [])

  useLayoutEffect(() => {
    now.current = { fields, lift, above }
    if (showing) read()
  }, [fields, lift, above, showing, read])

  useEffect(() => {
    if (!showing || fields.length === 0) return
    // What takes it down the page makes what holds it taller; what brings it in (a sheet) ends with it seen whole.
    const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(read)
    const seen = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(read, { threshold: [0, 1] })
    for (const field of fields) {
      seen?.observe(field)
      for (let each: HTMLElement | null = field; each; each = each.parentElement) sizes?.observe(each)
    }
    window.addEventListener('resize', read)
    return () => {
      sizes?.disconnect()
      seen?.disconnect()
      window.removeEventListener('resize', read)
    }
  }, [fields, showing, read])

  return { foot, left, keep, read }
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

/** What a toast in one of the provider's regions reads: it is no region of its own, and how many wait behind it. */
function ToastFrame({ behind, children }: { behind: number; children: ReactNode }) {
  return (
    <ToastRegionContext.Provider value={true}>
      <ToastBehindContext.Provider value={behind}>{children}</ToastBehindContext.Provider>
    </ToastRegionContext.Provider>
  )
}

/**
 * Toasts are shown one at a time, each for its full time. Two things happening
 * at once (an action's result and the event it caused) are shown one after the
 * other rather than the second replacing the first; those that wait show as edges behind it.
 *
 * Bottom centre: where pages put no control. Bottom right is where the buttons
 * that save and the paging of tables are; top right, the date ranges and the
 * exports.
 *
 * What offers to undo a removal (`useRemoval`) is shown at once, its time running; the toasts stand above it.
 */
export function ToastProvider({ wrapperClassName, children }: ToastProviderProps) {
  const [queue, setQueue] = useState<QueuedToast[]>([])
  // The toast shown, once dismissed: it leaves, its exit played, before the next one comes.
  const [leaving, setLeaving] = useState<number | null>(null)
  const nextId = useRef(0)

  /** The toast on the page, being read: one that comes never takes it away. */
  const reading = useRef<number | undefined>(undefined)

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
  const inset = Math.max(0, ...Object.values(insets))

  // One removal at a time can be undone: another takes its place, and the one before is done.
  const [offers, setOffers] = useState<Offered[]>([])
  const latest = useRef<{ id: number; end: () => void } | null>(null)
  const undoing = useRef<HTMLDivElement>(null)
  const offered = offers.some((each) => each.open)
  const [undoHeight, setUndoHeight] = useState(0)
  useEffect(() => {
    if (!offered) return setUndoHeight(0)
    const measure = () => setUndoHeight((undoing.current?.lastElementChild as HTMLElement | null)?.offsetHeight ?? 0)
    // Its words are put in its frame a render after it.
    const frame = requestAnimationFrame(measure)
    return () => cancelAnimationFrame(frame)
  }, [offered, offers.length])
  const undo = offered && undoHeight ? undoHeight + APART : 0

  // And off what is written in, wherever it stands.
  const { foot, left, keep, read: readFields } = useFieldsKept(inset, undo, current !== undefined || offers.length > 0)
  const lift = Math.max(inset, left)
  const clear = lift + undo

  const show = useCallback<ShowToast>(({ tone = 'neutral', ...message }) => {
    nextId.current += 1
    const toast = { ...message, tone, id: nextId.current }
    readFields()
    setQueue((waiting) => {
      const [first, ...behind] = waiting
      if (first === undefined || first.id !== reading.current) return [...waiting, toast].slice(-MAX_WAITING)
      return [first, ...[...behind, toast].slice(1 - MAX_WAITING)]
    })
  }, [readFields])

  const offer = useCallback((given: UndoOffer) => {
    latest.current?.end()
    nextId.current += 1
    const id = nextId.current
    let ended = false
    const once = (then: () => void) => () => {
      if (ended) return
      ended = true
      if (latest.current?.id === id) latest.current = null
      then()
    }
    const end = once(given.onEnd)
    latest.current = { id, end }
    readFields()
    setOffers((now) => [...now.map((each) => ({ ...each, open: false })), { ...given, onUndo: once(given.onUndo), onEnd: end, id, open: true }])
  }, [readFields])

  const frameClasses = cn('over-page motion-safe:transition-[margin-bottom] motion-safe:duration-300 motion-safe:ease-soft', wrapperClassName)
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
      wrapperClassName={frameClasses}
      wrapperStyle={clear ? { marginBottom: clear } : undefined}
      duration={displayTime(current, queue.length - 1)}
    />
  )

  return (
    <ToastContext.Provider value={show}>
      <UndoContext.Provider value={offer}>
        <ToastInsetContext.Provider value={setInset}>
          <ToastFieldsContext.Provider value={keep}>{children}</ToastFieldsContext.Provider>
        </ToastInsetContext.Provider>
      </UndoContext.Provider>
      {/* The live regions the toasts are said in, there from the start: a toast put in a region made with it is missed
          by some screen readers. Politely, or at once for what went wrong. */}
      <ToastFrame behind={queue.length - 1}>
        <div role="status">{current && !urgent && toast}</div>
      </ToastFrame>
      {/* Two elements after the page, never one more: an application whose root spaces its children would gain a gap. */}
      <div>
        <ToastFrame behind={queue.length - 1}>
          <div role="alert">{current && urgent && toast}</div>
        </ToastFrame>
        {/* Where the foot of the window is, to what is fixed there: a keyboard open on a phone, it is not the window's height. */}
        <div ref={foot} aria-hidden className="pointer-events-none fixed bottom-0 left-1/2" />
        <div ref={undoing}>
          {offers.map(({ id, open, title, description, duration, onUndo, onEnd }) => (
            <UndoToast
              key={id}
              open={open}
              title={title}
              description={description}
              duration={duration}
              onUndo={onUndo}
              onDismiss={() => {
                onEnd()
                setOffers((now) => now.map((each) => (each.id === id ? { ...each, open: false } : each)))
              }}
              onExitComplete={() => setOffers((now) => now.filter((each) => each.id !== id))}
              wrapperClassName={frameClasses}
              wrapperStyle={lift ? { marginBottom: lift } : undefined}
            />
          ))}
        </div>
      </div>
    </ToastContext.Provider>
  )
}
