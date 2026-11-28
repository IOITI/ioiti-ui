// The guide's block, as an application's AGENTS.md holds it: the rules of the design and the list of the components,
// between two marks, written by `npx ioiti-ui guide` and never by hand. Data and plain functions, no import: the
// command reads it built, and scripts/guide.mjs as it is written (the template's own block).

/** The mark the block starts at. */
export const START = '<!-- ioiti-ui:guide start (written by `npx ioiti-ui guide`: change nothing down to its end) -->'

/** The mark it ends at. */
export const END = '<!-- ioiti-ui:guide end -->'

/** Where the guide and the package are, from the file that holds the block. */
export interface Places {
  /** The guide's folder: `node_modules/ioiti-ui/dist/guide`. */
  guide: string
  /** The package's: `node_modules/ioiti-ui`. */
  package: string
}

/** The guide's words with the two places they name written out, between the marks. */
export function blockFor(words: string, places: Places): string {
  const said = words.replaceAll('{guide}', places.guide).replaceAll('{package}', places.package).trim()
  return `${START}\n\n${said}\n\n${END}`
}

/** The block a file holds, its marks included; nothing where it has none, or a start without its end. */
export function blockIn(text: string): string | undefined {
  const start = text.indexOf(START)
  if (start < 0) return undefined
  const end = text.indexOf(END, start)
  return end < 0 ? undefined : text.slice(start, end + END.length)
}

/**
 * The file with the block in it: in place of the one it holds, at its end where it holds none, alone where there is
 * no file yet. Nothing outside the marks changes.
 */
export function withBlock(text: string | undefined, block: string): string {
  if (text === undefined || !text.trim()) return `${block}\n`
  const held = blockIn(text)
  if (held !== undefined) return text.replace(held, () => block)
  return `${text.replace(/\s*$/, '')}\n\n${block}\n`
}
