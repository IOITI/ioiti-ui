import { Copy, TriangleAlert } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { announce } from '../lib/announce.js'
import { FADES_IN, PRESSABLE, RESHAPES } from '../lib/recipes.js'
import { cn, copyToClipboard } from '../lib/utils.js'
import { DrawnCheck } from './DrawnCheck.js'
import { Hint } from './Hint.js'
import { useMessages } from './locale-context.js'
import { Reshape } from './Reshape.js'

type Outcome = 'idle' | 'copied' | 'failed'

/** The props of `CopyButton`. */
export interface CopyButtonProps {
  /** What is copied, or a function giving it when the button is pressed. */
  value: string | (() => string)
  /** What it copies, in words: "Copy the key"; the provider's language's "Copy" by default. */
  label?: string
  /** The label written beside the icon, not only in its hint. */
  showLabel?: boolean
  size?: 'sm' | 'md'
  /** Told whether the copy was made. */
  onCopy?: (copied: boolean) => void
  className?: string
}

/**
 * Copies a value to the clipboard, and says it did: a check, drawn, for two seconds, and the words for a screen reader, in the
 * provider's language.
 */
export function CopyButton({ value, label: givenLabel, showLabel = false, size = 'md', onCopy, className }: CopyButtonProps) {
  const words = useMessages().field
  const label = givenLabel ?? words.copy
  const said: Record<Outcome, string> = { idle: '', copied: words.copied, failed: words.copyFailed }
  const [outcome, setOutcome] = useState<Outcome>('idle')
  // Whether it has copied since it was drawn: its icon then fades back in after the check.
  const [used, setUsed] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    const copied = await copyToClipboard(typeof value === 'function' ? value() : value).catch(() => false)
    // Where the clipboard is not given to the page, copying borrows the focus: it comes back here.
    button.current?.focus()
    setUsed(true)
    setOutcome(copied ? 'copied' : 'failed')
    announce(copied ? said.copied : said.failed)
    onCopy?.(copied)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOutcome('idle'), 2000)
  }

  const icon =
    outcome === 'copied' ? (
      <DrawnCheck className="text-positive" />
    ) : outcome === 'failed' ? (
      <TriangleAlert className={cn('text-warning', FADES_IN)} aria-hidden />
    ) : (
      <Copy className={cn(used && FADES_IN)} aria-hidden />
    )

  const drawn = (
    <button
      ref={button}
      type="button"
      aria-label={showLabel ? undefined : label}
      onClick={copy}
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md text-text-secondary transition-[color,background-color,scale] hover:bg-surface-hover hover:text-foreground',
        PRESSABLE,
        RESHAPES,
        // Small, inline in a chip or a bar's corner (24 px); else a small control's 32 px.
        size === 'sm' ? 'h-6 min-w-6 text-sm [&>svg]:size-3.5' : 'h-8 min-w-8 text-sm [&>svg]:size-4',
        showLabel && 'px-2',
        className,
      )}
    >
      <Reshape of={outcome}>
        {icon}
        {showLabel && (
          <span key={outcome} className={cn(used && FADES_IN)}>
            {outcome === 'idle' ? label : said[outcome]}
          </span>
        )}
      </Reshape>
    </button>
  )

  // An icon alone has its hint: what it does, then what came of it. A label written beside it says both.
  return <Hint content={showLabel ? '' : outcome === 'idle' ? label : said[outcome]}>{drawn}</Hint>
}
