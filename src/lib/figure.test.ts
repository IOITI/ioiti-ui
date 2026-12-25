import { describe, expect, it } from 'vitest'

import { partsOf, wayBetween } from './figure.js'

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
