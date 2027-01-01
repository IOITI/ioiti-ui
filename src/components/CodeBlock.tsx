import { useId, useMemo, useRef } from 'react'
import type { CSSProperties, ReactNode } from 'react'

import { highlightCode, splitLines } from '../lib/highlight.js'
import type { CodeLanguage, CodeToken, CodeTokenKind } from '../lib/highlight.js'
import { useFadingEdges } from '../lib/fading-edges.js'
import { useRoomyHeight } from '../lib/room-to-spare.js'
import { useScrollRegion } from '../lib/scroll-region.js'
import { cn } from '../lib/utils.js'
import { CopyButton } from './CopyButton.js'
import { useMessages } from './locale-context.js'

// The design's code colours (theme.css), each written out whole for Tailwind to find it.
const COLOUR: Record<CodeTokenKind, string> = {
  keyword: 'text-(--code-keyword)',
  string: 'text-(--code-string)',
  number: 'text-(--code-number)',
  comment: 'text-(--code-comment)',
  function: 'text-(--code-function)',
  namespace: 'text-(--code-namespace)',
  type: 'text-(--code-type)',
  builtin: 'text-(--code-builtin)',
  operator: 'text-(--code-operator)',
  // A diff's lines, in the tones of a gain and a loss (held at 4.5:1 on every surface, as text).
  inserted: 'text-(--positive)',
  deleted: 'text-(--negative)',
  plain: '',
}

// A diff's added or removed line, also marked at its edge: the colour is not the only sign of it.
const CHANGED_LINE: Partial<Record<CodeTokenKind, string>> = {
  inserted: 'shadow-[inset_2px_0_0_var(--positive)]',
  deleted: 'shadow-[inset_2px_0_0_var(--negative)]',
}

/** The props of `CodeBlock`. */
export interface CodeBlockProps {
  code: string
  /** How it is coloured: `text` not at all. */
  language?: CodeLanguage
  /** Another language's tokens, from the code: its own tokeniser. */
  highlight?: (code: string) => CodeToken[]
  /** Above the code: a file's name, what the code is. */
  label?: ReactNode
  /** The lines numbered, from 1 or from the number given. */
  lineNumbers?: boolean | number
  /** Lines to look at, by their number (from 1, or from `lineNumbers`). */
  highlightLines?: number[]
  /** Taller code scrolls inside it. */
  maxHeight?: number | string
  /** Long lines wrapped, rather than scrolled sideways. */
  wrap?: boolean
  /** A button that copies the code. */
  copyable?: boolean
  className?: string
}

/**
 * Code to read and copy: a payload, a configuration, a command, a diff. Coloured in the design's code colours
 * (json, js and ts with jsx, css, shell, toml, yaml, python; a unified diff's lines in the tones of a gain and a loss),
 * on a surface every one of them is read on at 4.5:1. As Elastic UI's code block does.
 */
export function CodeBlock({
  code,
  language = 'text',
  highlight,
  label,
  lineNumbers = false,
  highlightLines = [],
  maxHeight: ownMaxHeight,
  wrap = false,
  copyable = true,
  className,
}: CodeBlockProps) {
  const lines = useMemo(() => splitLines(highlight ? highlight(code) : highlightCode(code, language)), [code, language, highlight])
  const first = typeof lineNumbers === 'number' ? lineNumbers : 1
  const numbered = lineNumbers !== false
  const marked = new Set(highlightLines)
  const maxHeight = useRoomyHeight(ownMaxHeight)
  const scroll: CSSProperties | undefined = maxHeight === undefined ? undefined : { maxHeight }
  // Code that overflows is a region the keyboard can scroll, named by its label; code that fits is no stop for it. Its
  // words are the provider's language's.
  const words = useMessages().field
  const pre = useRef<HTMLPreElement>(null)
  const labelId = useId()
  const region = useScrollRegion(pre, label ? { labelledBy: labelId } : { label: words.code })
  useFadingEdges(pre)
  const copy = copyable && <CopyButton value={code} label={words.copyCode} size="sm" />

  return (
    <figure className={cn('relative min-w-0 rounded-xl border border-border bg-surface', className)}>
      {label && (
        <figcaption className="flex items-center justify-between gap-3 border-b border-border py-1 pl-3 pr-1.5 text-xs text-text-secondary">
          <span id={labelId} className="truncate">
            {label}
          </span>
          {copy}
        </figcaption>
      )}
      {/* Over the code's first line, centred on it (its 12 px of padding and 20 px line: 44 px), whatever the button's
          size: on the block's own surface, the code scrolled under it fading out before it, never showing through. It is
          as high as a block of one line, whose lower corner it has then. */}
      {!label && copy && (
        <div
          className={cn(
            'absolute right-0 top-0 z-10 flex h-11 items-center rounded-tr-xl bg-surface pl-1 pr-2.5 before:pointer-events-none before:absolute before:inset-y-0 before:right-full before:w-6 before:bg-linear-to-l before:from-surface before:to-transparent',
            lines.length === 1 && 'rounded-br-xl',
          )}
        >
          {copy}
        </div>
      )}
      <pre
        ref={pre}
        {...region}
        style={scroll}
        className={cn(
          'overflow-auto rounded-b-xl py-3 font-mono text-[13px] leading-5 text-foreground',
          // Wrapped, a word longer than the line (a URL, a hash) breaks too: `break-words` kept the code as wide.
          wrap ? 'whitespace-pre-wrap wrap-anywhere' : 'whitespace-pre',
          !label && 'rounded-t-xl',
          !label && copyable && 'pr-10',
        )}
      >
        {/* Scrolled sideways, as wide as its longest line: a marked line's colour runs under the whole of it. */}
        <code className={cn('block', !wrap && 'min-w-fit')}>
          {lines.map((tokens, index) => {
            const number = first + index
            const change = tokens.length > 0 ? CHANGED_LINE[tokens[0].kind] : undefined
            return (
              <span
                key={index}
                className={cn(
                  'block px-3',
                  change,
                  marked.has(number) && 'bg-surface-hover shadow-[inset_2px_0_0_var(--chart-series)]',
                )}
              >
                {numbered && (
                  <span aria-hidden className="mr-4 inline-block w-6 select-none text-right text-muted-foreground">
                    {number}
                  </span>
                )}
                {/* An empty line keeps its height (each line is a block: a copy of a selection keeps its breaks). */}
                {tokens.length === 0
                  ? '\u200b'
                  : tokens.map((token, at) => (
                      <span key={at} className={COLOUR[token.kind]}>
                        {token.text}
                      </span>
                    ))}
              </span>
            )
          })}
        </code>
      </pre>
    </figure>
  )
}

/** The props of `Code`. */
export interface CodeProps {
  /** The code: a name, a value, a key. */
  children: ReactNode
  className?: string
}

/** A word of code in a sentence: a name, a value, a key. */
export function Code({ children, className }: CodeProps) {
  return (
    // Over two lines, its frame is whole on each.
    <code
      className={cn('rounded-md border border-border bg-surface box-decoration-clone px-1.5 py-0.5 font-mono text-[0.85em] text-foreground', className)}
    >
      {children}
    </code>
  )
}
