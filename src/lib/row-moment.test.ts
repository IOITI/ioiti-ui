import { describe, expect, it } from 'vitest'

import { momentOf, momentText } from './row-moment.js'

const NOON = Date.UTC(2026, 9, 12, 12)
const row = (moment: Parameters<typeof momentText>[0]) => {
  const element = document.createElement('tr')
  const text = momentText(moment)
  if (text) element.setAttribute('data-moment', text)
  return element
}

describe('when a row is of', () => {
  it('is a moment, in milliseconds, as a date or as a text', () => {
    for (const moment of [NOON, new Date(NOON), '2026-10-12T12:00:00Z']) expect(momentOf(row(moment))).toEqual({ from: NOON, to: NOON })
    expect(momentOf(row(-5))).toEqual({ from: -5, to: -5 })
  })

  it('is how long it lasted, or since when it does', () => {
    expect(momentOf(row({ from: '2026-10-12T12:00:00Z', to: new Date(NOON + 5) }))).toEqual({ from: NOON, to: NOON + 5 })
    expect(momentOf(row({ from: NOON, to: null }))).toEqual({ from: NOON, to: Infinity })
    expect(momentText({ from: NOON, to: NOON })).toBe(momentText(NOON))
  })

  it('is not said where it is none', () => {
    for (const moment of [null, undefined, 'soon', NaN, { from: 'soon', to: null }, { from: NOON, to: 'soon' }, { from: NOON, to: NOON - 1 }]) expect(momentText(moment)).toBeUndefined()
  })
})
