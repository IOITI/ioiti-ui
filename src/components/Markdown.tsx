import { ArrowUpRight, CircleAlert, CircleCheck, Info, Maximize2, OctagonAlert, TriangleAlert } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { createContext, Fragment, useContext, useId, useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

import type { CodeLanguage } from '../lib/highlight.js'
import { safeHref } from '../lib/links.js'
import { inline, plain, readMarkdown } from '../lib/markdown.js'
import type { Align, Block, CalloutKind, Inline } from '../lib/markdown.js'
import { TONE_LINE, TONE_SOFT, TONE_TEXT } from '../lib/recipes.js'
import type { Tone } from '../lib/recipes.js'
import { useScrollRegion } from '../lib/scroll-region.js'
import { cn } from '../lib/utils.js'
import type { Messages } from '../locales/en.js'
import { Code, CodeBlock } from './CodeBlock.js'
import { useMessages } from './locale-context.js'
import { useSectionPlace } from './section-context.js'
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from './Table.js'
import { TextLink } from './TextLink.js'
import { Dialog } from './ui/settle-modal.js'

/** A picture of a document, as the application serves it. */
export interface MarkdownPicture {
  /** Its address. */
  src: string
  /** The address of the same picture in dark, shown in its place under the dark theme. */
  dark?: string
  /** Its width in pixels: with its height, its room is kept before it comes. */
  width?: number
  /** Its height in pixels. */
  height?: number
}

/** The props of `Markdown`. */
export interface MarkdownProps {
  /** The document, in Markdown. */
  content: string
  /**
   * `regular`: a page to read. `compact`: the size of the text around it, for a note or a description in a panel.
   * @default 'regular'
   */
  density?: 'regular' | 'compact'
  /**
   * Each heading a place a link leads to (`#its-words`, the id GitHub gives it), and a link to itself. For the document a
   * page is about: one on a page.
   * @default false
   */
  anchors?: boolean
  /** Where a link of the document leads, from its address as it is written: a file beside it, made a page of the application. */
  resolveLink?: (href: string) => string
  /** A picture of the document, from its address as it is written. As it is written, without it. */
  resolvePicture?: (src: string) => MarkdownPicture
  /** Over the document's own classes: the space around it, its width. */
  className?: string
}

/** What each block reads of the document it is in. */
interface Drawing extends Pick<MarkdownProps, 'resolveLink' | 'resolvePicture'> {
  compact: boolean
  anchors: boolean
  /** The level in the page of the document's first headings, and theirs in the document. */
  level: number
  top: number
}

/** Outside of a document: a line alone. */
const ALONE: Drawing = { compact: false, anchors: false, level: 2, top: 1 }

const DrawingContext = createContext<Drawing>(ALONE)

// What GitHub writes after ``` and the code block's name for it. Another language's code is shown as it is.
const LANGUAGES: Record<string, CodeLanguage> = {
  json: 'json', js: 'js', javascript: 'js', jsx: 'jsx', ts: 'ts', typescript: 'ts', tsx: 'tsx', css: 'css', toml: 'toml', ini: 'toml',
  yaml: 'yaml', yml: 'yaml', diff: 'diff', python: 'python', py: 'python', shell: 'shell', bash: 'shell', sh: 'shell', zsh: 'shell',
}

const CALLOUTS: Record<CalloutKind, { tone: Tone; Icon: LucideIcon; words: (layout: Messages['layout']) => string }> = {
  note: { tone: 'neutral', Icon: Info, words: (layout) => layout.calloutNote },
  tip: { tone: 'positive', Icon: CircleCheck, words: (layout) => layout.calloutTip },
  important: { tone: 'info', Icon: CircleAlert, words: (layout) => layout.calloutImportant },
  warning: { tone: 'warning', Icon: TriangleAlert, words: (layout) => layout.calloutWarning },
  caution: { tone: 'negative', Icon: OctagonAlert, words: (layout) => layout.calloutCaution },
}

/** A list's markers, by how deep it is: a disc, a circle under it, a square under that. */
const MARKERS = ['list-disc', 'list-[circle]', 'list-[square]']

const DepthContext = createContext(0)

/** An address of another site, once it is safe: what is of this one is left as it is written. */
const leaves = (href: string) => /^[a-z][a-z\d+.-]*:/i.test(href)

/** A link of the document: to a page of the application through its router; to another site, in a tab of its own. */
function DocumentLink({ href, children }: { href: string; children: ReactNode }) {
  const { resolveLink } = useContext(DrawingContext)
  const leadsTo = safeHref(resolveLink ? resolveLink(href) : href)
  // One that could run a script is no link: its words alone.
  if (!leadsTo) return children
  if (!leaves(leadsTo)) return <TextLink href={leadsTo}>{children}</TextLink>
  return (
    <TextLink href={leadsTo} reloadDocument target="_blank" rel="noopener noreferrer">
      {children}
      <ArrowUpRight aria-hidden className="ml-0.5 inline-block size-[0.85em] align-[-0.1em] text-muted-foreground" />
    </TextLink>
  )
}

/** Where a long name of code may break: after one of its marks, ten characters of it at least on each side. */
const IN_A_NAME = /(?<=\S{9}[_./])(?=\w\S{9})/

/** A name of code, which a line or a column too narrow for it breaks there (`trade.config.` `position_management`), not anywhere. */
function breakable(name: string): ReactNode {
  return name.split(IN_A_NAME).map((piece, index) => (
    <Fragment key={index}>
      {index > 0 && <wbr />}
      {piece}
    </Fragment>
  ))
}

/** The parts of a line; `linked={false}`, its links their words alone (in a heading, a link itself). */
function Parts({ parts, linked = true }: { parts: Inline[]; linked?: boolean }) {
  return parts.map((part, index) => {
    switch (part.type) {
      case 'code':
        return <Code key={index}>{breakable(part.text)}</Code>
      case 'strong':
        return (
          <strong key={index} className="font-semibold text-foreground">
            <Parts parts={part.parts} linked={linked} />
          </strong>
        )
      case 'emphasis':
        return (
          <em key={index}>
            <Parts parts={part.parts} linked={linked} />
          </em>
        )
      case 'link':
        if (!linked) return <Parts key={index} parts={part.parts} linked={false} />
        return (
          <DocumentLink key={index} href={part.href}>
            <Parts parts={part.parts} linked={false} />
          </DocumentLink>
        )
      default:
        return part.text
    }
  })
}

function Line({ text }: { text: string }) {
  return <Parts parts={inline(text)} />
}

/** A heading's size, by how deep it is under the document's first ones. */
const HEADING_SIZE = {
  regular: ['mt-6 text-xl first:mt-0', 'mt-4 text-base first:mt-0', 'mt-2 text-sm first:mt-0'],
  compact: ['mt-3 text-base first:mt-0', 'mt-2 text-sm first:mt-0', 'mt-1 text-sm first:mt-0'],
}

function Heading({ block }: { block: Extract<Block, { type: 'heading' }> }) {
  const { compact, anchors, level, top } = useContext(DrawingContext)
  const depth = block.level - top
  const Tag = `h${Math.min(level + depth, 6)}` as 'h2'
  const words = <Parts parts={inline(block.text)} linked={false} />
  return (
    <Tag
      id={anchors ? block.id : undefined}
      // Its corners are those of the outline that a link which leads here draws around it for a moment (land.ts).
      className={cn(
        'scroll-mt-20 rounded-md text-balance break-words font-semibold tracking-(--tracking-snug) text-foreground',
        HEADING_SIZE[compact ? 'compact' : 'regular'][Math.min(depth, 2)],
      )}
    >
      {anchors ? (
        <a href={`#${block.id}`} className="group/anchor">
          {words}
          <span
            aria-hidden
            className="ml-2 font-normal text-muted-foreground opacity-0 transition-opacity group-hover/anchor:opacity-100 group-focus-visible/anchor:opacity-100"
          >
            #
          </span>
        </a>
      ) : (
        words
      )}
    </Tag>
  )
}

function List({ block }: { block: Extract<Block, { type: 'list' }> }) {
  const depth = useContext(DepthContext)
  const List = block.ordered ? 'ol' : 'ul'
  return (
    <List
      start={block.ordered && block.start !== 1 ? block.start : undefined}
      className={cn(
        'space-y-2 pl-5 marker:text-muted-foreground',
        block.ordered ? 'list-decimal marker:tabular-nums' : MARKERS[Math.min(depth, MARKERS.length - 1)],
      )}
    >
      <DepthContext value={block.ordered ? depth : depth + 1}>
        {block.items.map((item, index) => (
          <li key={index} className="break-words pl-1">
            {item.length === 1 && item[0].type === 'paragraph' ? <Line text={item[0].text} /> : <Blocks blocks={item} className="gap-3" />}
          </li>
        ))}
      </DepthContext>
    </List>
  )
}

/** Room for a table's columns: narrower than this, it scrolls in its frame rather than breaking every line. */
const TABLE_ROOM = ['', '', '', 'min-w-[34rem]', 'min-w-[44rem]']

const cellClass = (align: Align) => (align === 'center' ? 'text-center' : undefined)

/** A table, named by the heading it is under (or by its columns, under none). */
function DocumentTable({ block, label }: { block: Extract<Block, { type: 'table' }>; label?: string }) {
  const { compact } = useContext(DrawingContext)
  return (
    <Table
      density={compact ? 'compact' : 'regular'}
      aria-label={label || block.head.map(plain).join(', ')}
      className={TABLE_ROOM[Math.min(block.head.length, TABLE_ROOM.length - 1)]}
    >
      <TableHead>
        <TableRow>
          {block.head.map((text, column) => (
            <TableHeaderCell key={column} numeric={block.align[column] === 'right'} className={cellClass(block.align[column])}>
              <Line text={text} />
            </TableHeaderCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {block.rows.map((row, index) => (
          <TableRow key={index}>
            {row.map((text, column) => (
              <TableCell key={column} numeric={block.align[column] === 'right'} className={cn('align-top', cellClass(block.align[column]))}>
                <Line text={text} />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

/** What a reader must not miss, in its tone: its kind in words, never by its colour alone. */
function Callout({ block }: { block: Extract<Block, { type: 'callout' }> }) {
  const { tone, Icon, words } = CALLOUTS[block.kind]
  const kind = words(useMessages().layout)
  return (
    <div role="note" aria-label={kind} className={cn('flex min-w-0 items-start gap-3 rounded-xl border p-4 text-sm', TONE_SOFT[tone], TONE_LINE[tone])}>
      <Icon aria-hidden className={cn('mt-0.5 size-4 shrink-0', TONE_TEXT[tone])} />
      <div className="min-w-0 flex-1 text-foreground">
        <p className="font-medium">{kind}</p>
        <Blocks blocks={block.blocks} className="mt-1 gap-2 leading-relaxed" />
      </div>
    </div>
  )
}

interface ThemedProps {
  picture: MarkdownPicture
  alt: string
  /** Of the light one, whose `alt` names what is about it. */
  id?: string
  className?: string
  style?: CSSProperties
}

/** The picture of the theme shown: the other is not loaded, nor read out. */
function Themed({ picture: { src, dark, width, height }, alt, id, className, style }: ThemedProps) {
  const drawn = (address: string, of: { id?: string; className?: string }) => (
    <img
      src={address}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      style={style}
      id={of.id}
      className={cn('h-auto rounded-xl border border-border', className, of.className)}
    />
  )
  return (
    <>
      {drawn(src, { id, className: dark && 'dark:hidden' })}
      {dark && drawn(dark, { className: 'hidden dark:block' })}
    </>
  )
}

/** Its own size at least, scrolled where the window has not that room; twice it at most, the whole of it in sight. */
const largeWidth = ({ width, height }: MarkdownPicture) =>
  width ? `max(${width}px, min(100%, ${2 * width}px${height ? `, (100dvh - 9rem) * ${width / height}` : ''}))` : '100%'

/** A picture made large, in its dialog. */
function LargePicture({ picture, alt }: Pick<ThemedProps, 'picture' | 'alt'>) {
  const words = useMessages().layout
  const frame = useRef<HTMLDivElement>(null)
  const stop = useScrollRegion(frame, { label: alt || words.picture })
  return (
    <div ref={frame} {...stop} className="overflow-x-auto rounded-xl focus-ring">
      <Themed picture={picture} alt={alt} className="mx-auto max-w-none" style={{ width: largeWidth(picture) }} />
    </div>
  )
}

/** A picture, whole in the width of the text; a press opens it large, where what is written in it can be read. */
function Picture({ block }: { block: Extract<Block, { type: 'picture' }> }) {
  const { resolvePicture } = useContext(DrawingContext)
  const words = useMessages().layout
  const id = useId()
  const [large, setLarge] = useState(false)
  const picture = resolvePicture ? resolvePicture(block.src) : { src: block.src }
  return (
    <figure className="space-y-2">
      <div className="relative w-fit max-w-full">
        <Themed picture={picture} alt={block.alt} id={id} className="max-w-full" />
        <button
          type="button"
          id={`${id}-button`}
          aria-label={words.enlarge}
          aria-labelledby={`${id}-button ${id}`}
          aria-haspopup="dialog"
          onClick={() => setLarge(true)}
          className="group/picture absolute inset-0 flex cursor-zoom-in items-start justify-end rounded-xl p-2 focus-ring"
        >
          {/* Seen under the pointer or the focus; always where there is no pointer to bring it. */}
          <span
            aria-hidden
            className="rounded-lg border border-border bg-surface p-1.5 text-muted-foreground opacity-0 transition-opacity group-hover/picture:opacity-100 group-focus-visible/picture:opacity-100 pointer-coarse:opacity-100"
          >
            <Maximize2 className="size-3.5" />
          </span>
        </button>
      </div>
      {block.caption && <figcaption className="text-xs text-muted-foreground">{block.caption}</figcaption>}
      <Dialog open={large} onOpenChange={setLarge} size="full" aria-label={block.alt || words.picture}>
        <LargePicture picture={picture} alt={block.alt} />
      </Dialog>
    </figure>
  )
}

function BlockOf({ block, label }: { block: Block; label?: string }) {
  switch (block.type) {
    case 'heading':
      return <Heading block={block} />
    case 'paragraph':
      return (
        <p className="text-pretty break-words">
          <Line text={block.text} />
        </p>
      )
    case 'list':
      return <List block={block} />
    case 'code':
      return <CodeBlock code={block.code} language={LANGUAGES[block.language] ?? 'text'} />
    case 'table':
      return <DocumentTable block={block} label={label} />
    case 'quote':
      return (
        <blockquote className="border-l-2 border-border pl-4 text-muted-foreground">
          <Blocks blocks={block.blocks} className="gap-2" />
        </blockquote>
      )
    case 'callout':
      return <Callout block={block} />
    case 'picture':
      return <Picture block={block} />
    case 'rule':
      return <hr className="border-border" />
  }
}

/** Blocks one under the other, each table named by the last heading before it. */
function Blocks({ blocks, className }: { blocks: Block[]; className?: string }) {
  return (
    <div className={cn('flex min-w-0 flex-col', className)}>
      {blocks.map((block, index) => (
        <BlockOf key={index} block={block} label={block.type === 'table' ? headingBefore(blocks, index) : undefined} />
      ))}
    </div>
  )
}

/** The words of the last heading before this block. */
function headingBefore(blocks: Block[], index: number): string | undefined {
  const heading = blocks.slice(0, index).findLast((block) => block.type === 'heading')
  return heading && plain(heading.text)
}

/**
 * A document written in Markdown, drawn in the design: a page of documentation, a description, release notes. It draws what
 * GitHub draws of the same file (headings, lists, code, tables, callouts, pictures), never HTML, and no link that could run
 * a script; a press on a picture opens it large. Its first headings are one level under the title of what holds it. An assistant's answer, which streams, is an
 * `AIResponse`.
 */
export function Markdown({ content, density = 'regular', anchors = false, resolveLink, resolvePicture, className }: MarkdownProps) {
  const { level } = useSectionPlace()
  const blocks = useMemo(() => readMarkdown(content), [content])
  const compact = density === 'compact'
  const drawing = useMemo<Drawing>(() => {
    const levels = blocks.flatMap((block) => (block.type === 'heading' ? [block.level] : []))
    return { compact, anchors, resolveLink, resolvePicture, level, top: levels.length ? Math.min(...levels) : 1 }
  }, [blocks, compact, anchors, resolveLink, resolvePicture, level])
  return (
    <DrawingContext value={drawing}>
      <DepthContext value={0}>
        <Blocks blocks={blocks} className={cn('text-foreground', compact ? 'gap-3 text-sm leading-relaxed' : 'gap-4 text-base leading-7', className)} />
      </DepthContext>
    </DrawingContext>
  )
}

/** The props of `InlineMarkdown`. */
export interface InlineMarkdownProps {
  /** The line, in Markdown. */
  content: string
  /** Where a link of the line leads, from its address as it is written. */
  resolveLink?: (href: string) => string
}

/**
 * A line of Markdown in a sentence, a description or a cell: its code, its strong words and its links, with no block around
 * them. A document is a `Markdown`.
 */
export function InlineMarkdown({ content, resolveLink }: InlineMarkdownProps) {
  const drawing = useMemo<Drawing>(() => ({ ...ALONE, resolveLink }), [resolveLink])
  return (
    <DrawingContext value={drawing}>
      <Line text={content} />
    </DrawingContext>
  )
}
