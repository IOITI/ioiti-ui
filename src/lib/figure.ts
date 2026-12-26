// A figure as it is written ("€4,524.00", "71.7%", "−0.3"), read for the motion of its digits: its parts, which way it goes
// from one text to the next, and by how much. Pure.

/** A figure in its parts: what stands before its first digit (a sign, a currency) and after its last (a unit), apart. */
export function partsOf(written: string): { head: string; digits: string[]; tail: string } {
  const [, head, digits, tail] = /^(\D*)(.*\d)?(.*)$/s.exec(written) ?? []
  return { head: head ?? '', digits: [...(digits ?? '')], tail: tail ?? '' }
}

/** What a figure's text says: its unit, how many decimals it has, its digits as one whole number, signed. */
interface Reading {
  unit: string
  decimals: number
  size: number
}

// What stands between two digits of one figure: what groups them, what begins its decimals. A letter, a colon or a slash
// makes it more than a figure ("2 h 05", "12:30", "3/5"), which has no digits to move one by one.
const ONE_FIGURE = /^[\d.,'’\s]+$/
// A sign, and the marks of direction some locales write beside one.
const SIGNS = /[+\-−\u200e\u200f\u061c\s]/g
const BELOW_ZERO = /^\W?[-−]|[-−]\s*$/

function read(written: string, decimal: string): Reading | null {
  const { head, digits: places, tail } = partsOf(written)
  const digits = places.join('')
  if (!ONE_FIGURE.test(digits)) return null
  const at = digits.lastIndexOf(decimal)
  const size = Number(digits.replace(/\D/g, ''))
  return {
    unit: `${head.replace(SIGNS, '')} ${tail.replace(SIGNS, '')}`,
    decimals: at < 0 ? 0 : digits.length - at - 1,
    size: BELOW_ZERO.test(head) ? -size : size,
  }
}

/**
 * The way a figure goes from one text to the next: 1 as it rises, -1 as it falls. 0 where neither can be told, or where the
 * two are not the same figure: another unit, other decimals ("999 ms" and "1.2 s"), a text that holds more than a figure.
 * *decimal* is what begins the decimals in the language it is written in.
 */
export function wayBetween(from: string, to: string, decimal: string): 1 | -1 | 0 {
  const [was, now] = [read(from, decimal), read(to, decimal)]
  if (!was || !now || was.unit !== now.unit || was.decimals !== now.decimals) return 0
  return Math.sign(now.size - was.size) as 1 | -1 | 0
}

/** By how much a figure went from one text to another, with what it is written with. */
export interface Difference {
  way: 1 | -1
  /** How much, without its sign. */
  by: number
  /** Written as the figure is, without its sign: "€310.20", "3 ms", and "2.1" for a percentage, whose change is in points. */
  written: string
  /** Whether the figure is a percentage. */
  points: boolean
}

// What may stand before a figure whose difference can be written: a currency. Anything else names it ("Day 12", "#5").
const CURRENCY = /^(?:\P{L}*\p{Sc}|\p{L}{1,3}\p{Sc}|[A-Z]{3}|kr\.?|Rp|RM)$/u
// The place in an order is no quantity: "4th" to "6th" is not "+2th".
const ORDINAL = /^(?:th|er|e|ème|ᵉ|º|ª|\.)$/
const spaced = (written: string) => written.replace(/\s/g, ' ')

/**
 * By how much a figure went from one text to the next, where it can be told: the same figure in both, each written as its
 * locale writes that number (*write*, to so many decimals, its thousands grouped or not). `null` otherwise: nothing is said
 * rather than something false.
 */
export function differenceBetween(
  from: string,
  to: string,
  decimal: string,
  write: (value: number, decimals: number, grouped: boolean) => string,
): Difference | null {
  const way = wayBetween(from, to, decimal)
  if (way === 0) return null
  const { head, digits, tail } = partsOf(to)
  const [before, after] = [head.replace(SIGNS, ''), tail.replace(SIGNS, '')]
  if ((before && before !== '%' && !CURRENCY.test(before)) || ORDINAL.test(after)) return null
  const [was, now] = [read(from, decimal), read(to, decimal)]
  if (!was || !now) return null
  const { decimals } = now
  const grouped = !/\d{4}/.test(digits.join('').split(decimal)[0])
  // Read in the language it was written in: "1,234.50" is no French figure.
  const reads = (text: string, { size }: Reading) => {
    const own = spaced(partsOf(text).digits.join(''))
    return [true, false].some((groups) => spaced(write(Math.abs(size) / 10 ** decimals, decimals, groups)) === own)
  }
  if (!reads(from, was) || !reads(to, now)) return null
  const by = Math.abs(now.size - was.size) / 10 ** decimals
  const points = before === '%' || after === '%'
  const figure = write(by, decimals, grouped)
  // The unit as it stands around the figure, its space with it; its sign is written before it all.
  const lead = head.replace(/[+\-−\u200e\u200f\u061c]/g, '').trimStart()
  return { way, by, points, written: points ? figure : `${lead}${figure}${tail.trimEnd()}` }
}
