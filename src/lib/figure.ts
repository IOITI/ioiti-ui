// A figure as it is written ("€4,524.00", "71.7%", "−0.3"), read for the motion of its digits: its parts, and which way it
// goes from one text to the next. Pure.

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
