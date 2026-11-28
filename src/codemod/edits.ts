// A file's text changed where it must be and nowhere else: edits by position, made from the end of the file so that
// each position stays where the file was read. The codemod's (transform.ts) and the doctor's (src/doctor/fix.ts).

/** A stretch of the text, and what stands there instead. */
export interface Edit {
  start: number
  end: number
  text: string
}

/** The text with its edits made: one inside another already made (an attribute rewritten whole) is dropped. */
export function applied(source: string, edits: readonly Edit[]): string {
  const ordered = [...edits].sort((a, b) => a.start - b.start || b.end - a.end)
  const kept: Edit[] = []
  for (const candidate of ordered) {
    const last = kept[kept.length - 1]
    if (last && candidate.start < last.end) continue
    kept.push(candidate)
  }
  let output = source
  for (const { start, end, text } of kept.reverse()) output = output.slice(0, start) + text + output.slice(end)
  return output
}
