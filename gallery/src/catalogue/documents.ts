// The gallery's documents, in the parts it shows of them: the guidelines (design-system/components/<Name>/README.md), the
// conventions (docs/conventions.md) and the CHANGELOG. Cut as they are written; the package's `Markdown` draws them.

/** Its paragraphs, tables and lists, as blank lines set them apart. */
const partsOf = (markdown: string) => markdown.trim().split(/\n[ \t]*\n+/)

const isTitle = (part: string) => /^#{1,6} /.test(part)

/** Its title, its first paragraph on one line, and what follows them. */
export function openingOf(markdown: string): { title: string; summary: string; rest: string } {
  const [title = '', summary = '', ...rest] = partsOf(markdown)
  return { title: title.replace(/^#+ /, ''), summary: summary.replace(/\s*\n\s*/g, ' '), rest: rest.join('\n\n') }
}

/**
 * What the gallery shows of the guidelines: all but the title, the summary (the page's description) and "You provide" (its
 * props tables). Its headings from `##` on stay, each saying whose the lines under it are (`## FanChart`).
 */
export function guidelinesOf(markdown: string): string {
  return partsOf(openingOf(markdown).rest)
    .filter((part) => !part.startsWith('**You provide**'))
    .join('\n\n')
}

/** What is under `## <heading>`, in its parts, to the next heading of its level or above; undefined without the heading. */
export function sectionOf(markdown: string, heading: string): string[] | undefined {
  const parts = partsOf(markdown)
  const start = parts.indexOf(`## ${heading}`)
  if (start === -1) return undefined
  const after = parts.slice(start + 1)
  const end = after.findIndex((part) => isTitle(part) && !part.startsWith('###'))
  return end === -1 ? after : after.slice(0, end)
}
