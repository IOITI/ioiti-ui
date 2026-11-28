// What an application has of drift today, kept in a file of its own (ioiti-doctor.json) so that `doctor --check` can
// hold it from the first day: nothing new is let in, and what is there only goes. Counts by rule and by file; plain
// functions, the command reads and writes the file.
import type { RuleId } from './find.js'

/** A rule's findings in each file that has some: `{ 'raw-table': { 'src/pages/Orders.tsx': 2 } }`. */
export type Counts = Partial<Record<RuleId, Record<string, number>>>

export interface Counted {
  rule: RuleId
  file: string
  /** How many today, and how many the baseline lets be. */
  count: number
  kept: number
}

/** What is counted today against what the baseline holds: what is above it, and what is below. */
export function compare(today: Counts, baseline: Counts): { above: Counted[]; below: Counted[] } {
  const above: Counted[] = []
  const below: Counted[] = []
  const rules = [...new Set([...Object.keys(today), ...Object.keys(baseline)])].sort() as RuleId[]
  for (const rule of rules) {
    const files = [...new Set([...Object.keys(today[rule] ?? {}), ...Object.keys(baseline[rule] ?? {})])].sort()
    for (const file of files) {
      const count = today[rule]?.[file] ?? 0
      const kept = baseline[rule]?.[file] ?? 0
      if (count > kept) above.push({ rule, file, count, kept })
      else if (count < kept) below.push({ rule, file, count, kept })
    }
  }
  return { above, below }
}

/** The baseline brought down to today's counts, never up: what went is taken off, what came stays refused. */
export function shrunk(today: Counts, baseline: Counts): Counts {
  const next: Counts = {}
  for (const rule of Object.keys(baseline).sort() as RuleId[]) {
    for (const file of Object.keys(baseline[rule] ?? {}).sort()) {
      const count = Math.min(today[rule]?.[file] ?? 0, baseline[rule]?.[file] ?? 0)
      if (count > 0) (next[rule] ??= {})[file] = count
    }
  }
  return next
}

/** Counts in the order a file keeps them: rules, then files, by name. */
export function ordered(counts: Counts): Counts {
  const next: Counts = {}
  for (const rule of Object.keys(counts).sort() as RuleId[]) {
    for (const file of Object.keys(counts[rule] ?? {}).sort()) {
      const count = counts[rule]?.[file] ?? 0
      if (count > 0) (next[rule] ??= {})[file] = count
    }
  }
  return next
}
