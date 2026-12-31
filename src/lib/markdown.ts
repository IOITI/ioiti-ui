// A document written in Markdown, read into blocks: what GitHub draws of the same file, for the few things a document of
// an application uses. Headings, paragraphs, lists (what an item holds indented under it: a command, a second paragraph,
// another list), code, tables, quotes and GitHub's callouts, pictures, rules; in a line, `code`, **strong** and
// *emphasised* words, links. HTML is never read as such: its text is drawn as it is written, a comment not at all.

/** A column's alignment, as a table's second line writes it (`:--`, `:-:`, `--:`); `null` where it says none. */
export type Align = 'left' | 'center' | 'right' | null

/** GitHub's five callouts (`> [!WARNING]`). */
export type CalloutKind = 'note' | 'tip' | 'important' | 'warning' | 'caution'

export type Block =
  | { type: 'heading'; level: number; text: string; id: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; ordered: boolean; start: number; items: Block[][] }
  | { type: 'code'; language: string; code: string }
  | { type: 'table'; head: string[]; align: Align[]; rows: string[][] }
  | { type: 'quote'; blocks: Block[] }
  | { type: 'callout'; kind: CalloutKind; blocks: Block[] }
  | { type: 'picture'; src: string; alt: string; caption?: string }
  | { type: 'rule' }

/** A part of a line; `text` is its words alone, what holds others has them as `parts`. */
export type Inline =
  | { type: 'text' | 'code'; text: string }
  | { type: 'strong' | 'emphasis'; text: string; parts: Inline[] }
  | { type: 'link'; text: string; href: string; parts: Inline[] }

/** A heading of a document, for the list of its parts: its words, and the id its link leads to (`#its-id`). */
export interface MarkdownHeading {
  /** What `#…` leads to: its words as GitHub makes an address of them. */
  id: string
  /** Its words, without their marks. */
  label: string
  /** 1 for `#`, 2 for `##`… */
  level: number
}

const FENCE = /^( {0,3})(`{3,}(?!.*`)|~{3,})[ \t]*([^\s`]*)/
// Of any depth: one in an item of a list is indented as far as its text.
const ANY_FENCE = /^\s*(`{3,}(?!.*`)|~{3,})/
const HEADING = /^ {0,3}(#{1,6})[ \t]+(.*)$/
const RULE = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/
const QUOTE = /^ {0,3}> ?/
const CALLOUT = /^\[!(note|tip|important|warning|caution)\][ \t]*$/i
const ITEM = /^( *)([-*+]|\d{1,9}[.)])( +|$)/
const DEFINITION = /^ {0,3}\[([^\]]+)\]:\s*<?([^\s>]+)>?(?:\s+.*)?$/
const COLUMN = /^:?-+:?$/
const PICTURE = /^!\[([^\]]*)\]\(\s*<?([^\s<>()]+)>?(?:\s+"([^"]*)")?\s*\)$/
const REFERENCE = /\[([^\]]{1,999})\](?:\[([^\]]{0,999})\])?(?!\()/g

/** A link's label as Markdown matches it: case and spaces aside. */
const labelOf = (text: string) => text.trim().replace(/\s+/g, ' ').toLowerCase()

/** Whether the fence opened by *open* ends at this line. */
const closes = (open: string, line: string) => {
  const end = line.trim()
  return end.length >= open.length && end === open[0].repeat(end.length)
}

/**
 * The document's lines without what draws nothing: its comments, and the links it defines on lines of their own
 * (`[0.30.0]: https://…`), given by their label. Neither is one in a block of code, nor a link's line in a paragraph.
 */
function drawnLines(markdown: string): { lines: string[]; links: Map<string, string> } {
  const links = new Map<string, string>()
  const lines: string[] = []
  let fence: string | undefined
  let comment = false
  let running = false
  for (const line of markdown.replace(/\r\n?/g, '\n').split('\n')) {
    if (fence !== undefined) {
      if (closes(fence, line)) fence = undefined
      lines.push(line)
      continue
    }
    if (comment || line.trimStart().startsWith('<!--')) {
      comment = !line.includes('-->')
      continue
    }
    fence = ANY_FENCE.exec(line)?.[1]
    const definition = running || fence !== undefined ? null : DEFINITION.exec(line)
    if (definition) {
      // The first of a label is its address.
      if (!links.has(labelOf(definition[1]))) links.set(labelOf(definition[1]), definition[2])
      continue
    }
    lines.push(line)
    running = fence === undefined && line.trim() !== '' && !HEADING.test(line)
  }
  return { lines, links }
}

/** A line's `[words]` and `[words][label]` made links where the document defines their label; its code kept as it is. */
function linked(text: string, links: Map<string, string>): string {
  if (!links.size || !text.includes('[')) return text
  return text
    .split(/(`[^`]*`)/)
    .map((part, index) =>
      index % 2
        ? part
        : part.replace(REFERENCE, (whole, words: string, label?: string) => {
            const href = links.get(labelOf(label || words))
            return href ? `[${words}](${href})` : whole
          }),
    )
    .join('')
}

/** A table's line in its cells: the pipes at its ends dropped, `\|` a pipe in a cell. */
function cellsOf(line: string): string[] {
  let row = line.trim()
  if (row.startsWith('|')) row = row.slice(1)
  if (row.endsWith('|') && !row.endsWith('\\|')) row = row.slice(0, -1)
  return row.split(/(?<!\\)\|/).map((cell) => cell.trim().replace(/\\\|/g, '|'))
}

/** Whether a table starts at this line: a line of cells (`| a | b |`), then the line of its columns (`| - | -: |`). */
function startsTable(lines: string[], index: number): boolean {
  if (!/^\s*\|/.test(lines[index]) || lines[index + 1] === undefined) return false
  const columns = cellsOf(lines[index + 1])
  return columns.every((column) => COLUMN.test(column)) && columns.length === cellsOf(lines[index]).length
}

function alignOf(cell: string): Align {
  const left = cell.startsWith(':')
  const right = cell.endsWith(':')
  return left && right ? 'center' : right ? 'right' : left ? 'left' : null
}

/** Whether a line starts a block, which ends the paragraph before it. A number other than 1 is a word of the paragraph. */
function startsBlock(lines: string[], index: number): boolean {
  const line = lines[index]
  const item = ITEM.exec(line)
  return (
    FENCE.test(line) ||
    HEADING.test(line) ||
    RULE.test(line) ||
    QUOTE.test(line) ||
    startsTable(lines, index) ||
    (item !== null && item[3] !== '' && (/^\D/.test(item[2]) || /^1\D$/.test(item[2])))
  )
}

const indentOf = (line: string) => line.length - line.trimStart().length

/** The next line with something on it, from this one; past the last one, none. */
function written(lines: string[], from: number): number {
  let index = from
  while (index < lines.length && !lines[index].trim()) index += 1
  return index
}

/** A document as it is read: the links it defines by a label, and how many headings took each id. */
interface Reading {
  links: Map<string, string>
  ids: Map<string, number>
}

/** The id of a heading: its words', then `-1`, `-2` for the next ones of the same words. */
function idOf(text: string, { ids }: Reading): string {
  const id = anchorOf(plain(text))
  const before = ids.get(id) ?? 0
  ids.set(id, before + 1)
  return before ? `${id}-${before}` : id
}

function blocksOf(lines: string[], reading: Reading): Block[] {
  const words = (text: string) => linked(text, reading.links)
  const found: Block[] = []
  let index = 0
  while (index < lines.length) {
    const line = lines[index]
    const fence = FENCE.exec(line)
    const heading = HEADING.exec(line)
    if (!line.trim()) {
      index += 1
    } else if (fence) {
      const [, indent, open, language] = fence
      const code: string[] = []
      index += 1
      while (index < lines.length && !closes(open, lines[index])) {
        // Its lines start where its fence does.
        code.push(lines[index].slice(Math.min(indentOf(lines[index]), indent.length)))
        index += 1
      }
      index += 1
      found.push({ type: 'code', language: language.toLowerCase(), code: code.join('\n') })
    } else if (heading) {
      // It may be closed as it is opened: `## Its words ##`.
      const text = words(heading[2].trim().replace(/(^|[ \t])#+$/, '').trim())
      found.push({ type: 'heading', level: heading[1].length, text, id: idOf(text, reading) })
      index += 1
    } else if (RULE.test(line)) {
      found.push({ type: 'rule' })
      index += 1
    } else if (QUOTE.test(line)) {
      const quoted: string[] = []
      while (index < lines.length && QUOTE.test(lines[index])) quoted.push(lines[index++].replace(QUOTE, ''))
      const callout = CALLOUT.exec(quoted[0])
      found.push(
        callout
          ? { type: 'callout', kind: callout[1].toLowerCase() as CalloutKind, blocks: blocksOf(quoted.slice(1), reading) }
          : { type: 'quote', blocks: blocksOf(quoted, reading) },
      )
    } else if (startsTable(lines, index)) {
      const head = cellsOf(line).map(words)
      const align = cellsOf(lines[index + 1]).map(alignOf)
      const rows: string[][] = []
      index += 2
      while (index < lines.length && /^\s*\|/.test(lines[index])) {
        const cells = cellsOf(lines[index++])
        rows.push(head.map((_, column) => words(cells[column] ?? '')))
      }
      found.push({ type: 'table', head, align, rows })
    } else if (ITEM.test(line)) {
      const list = listAt(lines, index, reading)
      found.push(list.block)
      index = list.end
    } else {
      const text = [line.trim()]
      index += 1
      while (index < lines.length && lines[index].trim() && !startsBlock(lines, index)) text.push(lines[index++].trim())
      const picture = text.length === 1 ? PICTURE.exec(text[0]) : null
      found.push(
        picture
          ? { type: 'picture', alt: picture[1], src: picture[2], ...(picture[3] && { caption: picture[3] }) }
          : { type: 'paragraph', text: words(text.join(' ')) },
      )
    }
  }
  return found
}

/** The list that starts at this line, and the line after it: its items, each with what is indented under it. */
function listAt(lines: string[], from: number, reading: Reading): { block: Block; end: number } {
  const [, , marker] = ITEM.exec(lines[from])!
  const ordered = /\d/.test(marker)
  const items: Block[][] = []
  let index = from
  while (index < lines.length) {
    const item = ITEM.exec(lines[index])
    // A bullet of another sort, or a number written otherwise (`1)`), starts a list of its own.
    if (!item || item[2].at(-1) !== marker.at(-1) || /\d/.test(item[2]) !== ordered || RULE.test(lines[index])) break
    // Where its text starts: what is indented as far is in it. Five spaces or more are one, then code's indent.
    const inside = item[1].length + item[2].length + (item[3].length > 4 || !item[3] ? 1 : item[3].length)
    const own = [lines[index].slice(inside)]
    index += 1
    while (index < lines.length) {
      const line = lines[index]
      if (!line.trim()) {
        // A blank line is the item's where what follows it still is.
        const next = written(lines, index)
        if (next === lines.length || indentOf(lines[next]) < inside) break
        own.push('')
      } else if (indentOf(line) >= inside) {
        own.push(line.slice(inside))
      } else if (own.at(-1)!.trim() && !ITEM.test(line) && !startsBlock(lines, index)) {
        // A line less indented goes on with the paragraph above it.
        own.push(line.trim())
      } else {
        break
      }
      index += 1
    }
    items.push(blocksOf(own, reading))
    // Items may be set apart by blank lines.
    const next = written(lines, index)
    if (next < lines.length && ITEM.test(lines[next])) index = next
  }
  return { block: { type: 'list', ordered, start: ordered ? parseInt(marker, 10) : 1, items }, end: index }
}

/** A document's blocks. */
export function readMarkdown(markdown: string): Block[] {
  const { lines, links } = drawnLines(markdown)
  return blocksOf(lines, { links, ids: new Map() })
}

/**
 * The headings of a document, for the list of its parts (ScrollProgressNav, a search): their words, and the id of each where
 * `Markdown` is given `anchors`. Those in a list or a quote are left out.
 */
export function markdownHeadings(content: string): MarkdownHeading[] {
  return readMarkdown(content).flatMap((block) =>
    block.type === 'heading' ? [{ id: block.id, label: plain(block.text), level: block.level }] : [],
  )
}

/** The words of blocks, a line each: a row of a table is one, its cells set apart by tabs as a browser copies them. */
function wordsOf(blocks: Block[]): string[] {
  return blocks.flatMap((block) => {
    switch (block.type) {
      case 'heading':
      case 'paragraph':
        return [plain(block.text)]
      case 'list':
        return block.items.flatMap(wordsOf)
      case 'table':
        return [block.head, ...block.rows].map((row) => row.map(plain).join('\t'))
      case 'quote':
      case 'callout':
        return wordsOf(block.blocks)
      case 'code':
        return [block.code]
      case 'picture':
        return [block.alt]
      case 'rule':
        return []
    }
  })
}

/**
 * The words of a document without their marks, for what draws none: a search, a preview, the description of a page. A line
 * for each of its paragraphs, items and rows.
 */
export function markdownText(content: string): string {
  return wordsOf(readMarkdown(content)).join('\n')
}

/**
 * What GitHub's address of a heading is made of its words: in small letters, its spaces hyphens, all that is no letter,
 * number, hyphen or underscore left out.
 */
export function anchorOf(words: string): string {
  return words
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{Nd}\p{Pc}\- ]/gu, '')
    .replace(/ /g, '-')
}

// ── a line ──

/** The words of a line's parts. */
const plainOf = (parts: Inline[]) => parts.map((part) => part.text).join('')

/** The code span that starts here: what it holds, and where it ends. As many backticks close it as opened it. */
function codeAt(text: string, at: number): { code: string; end: number } | undefined {
  if (text[at] !== '`' || text[at - 1] === '`') return undefined
  const ticks = /^`+/.exec(text.slice(at))![0]
  for (let close = text.indexOf(ticks, at + ticks.length); close !== -1; close = text.indexOf(ticks, close + 1)) {
    if (text[close - 1] === '`' || text[close + ticks.length] === '`') continue
    const code = text.slice(at + ticks.length, close)
    // A space at each end lets the code start with a backtick.
    return { code: /^ .*[^ ].* $/.test(code) ? code.slice(1, -1) : code, end: close + ticks.length }
  }
  return undefined
}

/** Where the search goes on from after what cannot hold a mark: a code span, a character written with a `\`. */
const past = (text: string, at: number) => codeAt(text, at)?.end ?? (text[at] === '\\' ? at + 2 : at)

/** The next `**` from here, past code spans; -1 if none. */
function strongClose(text: string, from: number): number {
  for (let at = from; at < text.length; at += 1) {
    const next = past(text, at)
    if (next !== at) at = next - 1
    else if (text.startsWith('**', at)) return at
  }
  return -1
}

/** A `*` alone (no other beside it). */
const single = (text: string, at: number) => text[at] === '*' && text[at - 1] !== '*' && text[at + 1] !== '*'

/** The `*` that closes an emphasis opened before `from`, past code spans: one after a letter, not a space; -1 if none. */
function emphasisClose(text: string, from: number): number {
  for (let at = from; at < text.length; at += 1) {
    const next = past(text, at)
    if (next !== at) at = next - 1
    else if (single(text, at) && !/\s/.test(text[at - 1])) return at
  }
  return -1
}

/** The `]` that closes the `[` here, past code spans and pairs of brackets; -1 if none. */
function bracketClose(text: string, at: number): number {
  let depth = 0
  for (let index = at; index < text.length; index += 1) {
    const next = past(text, index)
    if (next !== index) index = next - 1
    else if (text[index] === '[') depth += 1
    else if (text[index] === ']' && --depth === 0) return index
  }
  return -1
}

const DESTINATION = /^\(\s*<?([^\s<>()]+)>?(?:\s+"[^"]*")?\s*\)/
const ADDRESS = /^<((?:https?:\/\/|mailto:)[^\s<>]+)>/

/** The part of a line that starts here, and where it ends: code, strong or emphasised words, a link, a character. */
function partAt(text: string, at: number): { part: Inline; end: number } | undefined {
  const char = text[at]
  const code = codeAt(text, at)
  if (code) return { part: { type: 'code', text: code.code }, end: code.end }
  // A mark written with a `\` is the character.
  if (char === '\\' && /[!-/:-@[-`{-~]/.test(text[at + 1] ?? '')) return { part: { type: 'text', text: text[at + 1] }, end: at + 2 }
  if (text.startsWith('**', at)) {
    const close = strongClose(text, at + 2)
    if (close <= at + 2) return undefined
    const parts = inline(text.slice(at + 2, close))
    return { part: { type: 'strong', text: plainOf(parts), parts }, end: close + 2 }
  }
  if (single(text, at) && text[at + 1] && !/\s/.test(text[at + 1])) {
    const close = emphasisClose(text, at + 2)
    if (close === -1) return undefined
    const parts = inline(text.slice(at + 1, close))
    return { part: { type: 'emphasis', text: plainOf(parts), parts }, end: close + 1 }
  }
  if (char === '<') {
    const address = ADDRESS.exec(text.slice(at))
    if (!address) return undefined
    const words = address[1].replace(/^mailto:/, '')
    return { part: { type: 'link', text: words, href: address[1], parts: [{ type: 'text', text: words }] }, end: at + address[0].length }
  }
  // A picture in a line of text is its words.
  const picture = char === '!' && text[at + 1] === '['
  if (char === '[' || picture) {
    const open = picture ? at + 1 : at
    const close = bracketClose(text, open)
    const destination = close > open ? DESTINATION.exec(text.slice(close + 1)) : null
    if (!destination || (!picture && close === open + 1)) return undefined
    const end = close + 1 + destination[0].length
    if (picture) return { part: { type: 'text', text: text.slice(open + 1, close) }, end }
    const parts = inline(text.slice(open + 1, close))
    return { part: { type: 'link', text: plainOf(parts), href: destination[1], parts }, end }
  }
  return undefined
}

/** A line in its parts. */
export function inline(text: string): Inline[] {
  const parts: Inline[] = []
  let words = ''
  let at = 0
  while (at < text.length) {
    const found = partAt(text, at)
    if (found?.part.type === 'text') words += found.part.text
    else if (!found) words += text[at]
    else {
      if (words) parts.push({ type: 'text', text: words })
      words = ''
      parts.push(found.part)
    }
    at = found ? found.end : at + 1
  }
  if (words) parts.push({ type: 'text', text: words })
  return parts
}

/** A line's words, without their marks. */
export function plain(text: string): string {
  return plainOf(inline(text))
}
