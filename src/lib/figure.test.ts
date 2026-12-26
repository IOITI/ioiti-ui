import { describe, expect, it } from 'vitest'

import { differenceBetween, partsOf, wayBetween } from './figure.js'

describe('a figure in its parts', () => {
  it('keeps what stands around its digits apart, whatever stands between them', () => {
    expect(partsOf('−€4,524.00')).toEqual({ head: '−€', digits: [...'4,524.00'], tail: '' })
    expect(partsOf('1\u202f234,50\u00a0€')).toEqual({ head: '', digits: [...'1\u202f234,50'], tail: '\u00a0€' })
    expect(partsOf('—')).toEqual({ head: '—', digits: [], tail: '' })
  })
})

describe('the way a figure goes', () => {
  it('is read from its text: up as it rises, down as it falls, a loss below a gain', () => {
    expect(wayBetween('€4,524.00', '€4,530.10', '.')).toBe(1)
    expect(wayBetween('71.7%', '71.6%', '.')).toBe(-1)
    expect(wayBetween('999', '1,000', '.')).toBe(1)
    expect(wayBetween('−€0.10', '+€0.20', '.')).toBe(1)
    expect(wayBetween('−€0.10', '−€0.20', '.')).toBe(-1)
    expect(wayBetween('1\u202f234,50\u00a0€', '999,00\u00a0€', ',')).toBe(-1)
    expect(wayBetween('−12,40\u00a0€', '−11,00\u00a0€', ',')).toBe(1)
  })

  it('is none where it is another figure: its unit or its decimals changed', () => {
    expect(wayBetween('€12.00', '$13.00', '.')).toBe(0)
    expect(wayBetween('999 ms', '1.2 s', '.')).toBe(0)
    expect(wayBetween('999', '1.2k', '.')).toBe(0)
    expect(wayBetween('12', '12.5', '.')).toBe(0)
  })

  it('is none to or from what is no figure, or more than one', () => {
    expect(wayBetween('—', '12', '.')).toBe(0)
    expect(wayBetween('12', '—', '.')).toBe(0)
    expect(wayBetween('3/5', '4/5', '.')).toBe(0)
    expect(wayBetween('12:30', '12:31', '.')).toBe(0)
    expect(wayBetween('2 h 05', '2 h 06', '.')).toBe(0)
    expect(wayBetween('24 Dec 2026', '25 Dec 2026', '.')).toBe(0)
  })

  it('is none where the text did not change, or only how it is written', () => {
    expect(wayBetween('12.0%', '12.0%', '.')).toBe(0)
    expect(wayBetween('1234', '1,234', '.')).toBe(0)
  })

  it('is told, or none is, where another language wrote it', () => {
    // English in a French page: the comma is read as what begins the decimals.
    expect(wayBetween('1,234.50', '1,235.50', ',')).toBe(1)
    expect(wayBetween('999.50', '1,000.50', ',')).toBe(0)
  })
})

describe('by how much a figure went', () => {
  /** Written as *locale* writes it. */
  const between = (from: string, to: string, locale = 'en-GB') => {
    const decimal = new Intl.NumberFormat(locale).formatToParts(1.5).find((part) => part.type === 'decimal')!.value
    return differenceBetween(from, to, decimal, (value, decimals, useGrouping) =>
      new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping }).format(value),
    )
  }
  const written = (from: string, to: string, locale?: string) => {
    const found = between(from, to, locale)
    return found && `${found.way > 0 ? '+' : '\u2212'}${found.written}${found.points ? ' points' : ''}`
  }

  it('is written as the figure is: its unit, its decimals, its thousands', () => {
    expect(written('€4,524.00', '€4,834.20')).toBe('+€310.20')
    expect(written('1,284', '1,279')).toBe('\u22125')
    expect(written('+€12.40', '\u2212€3.10')).toBe('\u2212€15.50')
    expect(written('190 ms', '1,204 ms')).toBe('+1,014 ms')
    expect(written('CHF 12.00', 'CHF 1,512.00')).toBe('+CHF 1,500.00')
    expect(written('12.0k', '13.4k')).toBe('+1.4k')
    expect(written('12 trades', '15 trades')).toBe('+3 trades')
    // As the figure, thousands not grouped.
    expect(written('1204.50 kg', '3404.50 kg')).toBe('+2200.00 kg')
    expect(written('1\u202f234,50\u00a0€', '1\u202f544,70\u00a0€', 'fr-FR')).toBe('+310,20\u00a0€')
  })

  it('is in points for a percentage', () => {
    expect(written('71.7%', '73.8%')).toBe('+2.1 points')
    expect(written('71,70\u00a0%', '71,20\u00a0%', 'fr-FR')).toBe('\u22120,50 points')
    expect(between('%71', '%72', 'en-GB')).toMatchObject({ points: true, by: 1 })
  })

  it('is not told where it could be false: another unit, a name, a place in an order, another language', () => {
    expect(written('999 ms', '1.2 s')).toBeNull()
    expect(written('€12.00', '$13.00')).toBeNull()
    expect(written('Day 12', 'Day 14')).toBeNull()
    expect(written('#5', '#3')).toBeNull()
    expect(written('4th', '6th')).toBeNull()
    expect(written('1 trade', '2 trades')).toBeNull()
    expect(written('3/5', '4/5')).toBeNull()
    expect(written('12', '12')).toBeNull()
    // English in a French page: its comma begins no decimals.
    expect(written('1,234.50', '1,235.50', 'fr-FR')).toBeNull()
    expect(written('999.50', '998.50', 'fr-FR')).toBeNull()
  })
})
