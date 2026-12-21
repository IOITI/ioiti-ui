// What fills a meter, part by part (a window's prompt, its tools, its conversation; a disk's groups): the segments its
// bar draws. The first four parts take the compare colours in their order, those after them one segment in the design's
// grey, as a donut's segments do: no fifth colour reads apart from the four for every reader.
import { COMPARE_COLOURS, MUTED_COLOUR } from '../lib/chart-colours.js'

/** A part of what a meter holds: what it is, and its share of the whole. */
export interface MeterPart {
  /** What it is ("System prompt"): said with its share to a screen reader. */
  label: string
  /** Its share of the whole, 0 to 1. */
  ratio: number
}

/** A segment of a meter's bar: one part, or the parts after the fourth together. */
export interface MeterSegment {
  /** Its weight among the segments: they share the meter's fill in proportion. */
  weight: number
  colour: string
  /** The parts it draws, by their index among the parts. */
  parts: number[]
}

/** A part's ratio as it is drawn: nothing below zero, nothing for what is not a number. */
export const partShare = (part: MeterPart) => (Number.isFinite(part.ratio) ? Math.max(0, part.ratio) : 0)

/**
 * The segments of a meter's parts, in their order; a part of nothing draws none. The first `coloured` parts (four at
 * most) take their colours, the others the grey: fewer where the last part is what the others leave ("Other").
 */
export function meterSegments(parts: readonly MeterPart[], coloured: number = COMPARE_COLOURS.length): MeterSegment[] {
  const own: MeterSegment[] = parts.slice(0, Math.min(coloured, COMPARE_COLOURS.length)).map((part, index) => ({
    weight: partShare(part),
    colour: COMPARE_COLOURS[index],
    parts: [index],
  }))
  const rest = parts.slice(own.length)
  const segments =
    rest.length > 0
      ? [
          ...own,
          {
            weight: rest.reduce((sum, part) => sum + partShare(part), 0),
            colour: MUTED_COLOUR,
            parts: rest.map((_, index) => index + own.length),
          },
        ]
      : own
  return segments.filter((segment) => segment.weight > 0)
}

/** The colour a part is drawn in: its own for the first `coloured` (four at most), the rest's grey after them. */
export function partColour(index: number, coloured: number = COMPARE_COLOURS.length): string {
  return index < coloured ? (COMPARE_COLOURS[index] ?? MUTED_COLOUR) : MUTED_COLOUR
}
