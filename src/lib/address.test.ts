import { describe, expect, it } from 'vitest'

import { param, readTableState, writeTableState } from './address.js'
import { ALL_TIME, rangeParams } from './dateRange.js'

const TODAY = new Date(2026, 10, 30)
const today = () => TODAY

describe('a value kept in the address', () => {
  it('holds the stretch a chart shows, its moments in UTC and as short as they can be', () => {
    const span = param.span()
    const days = { from: Date.UTC(2026, 9, 3), to: Date.UTC(2026, 9, 5) }
    const hours = { from: Date.UTC(2026, 9, 3, 9, 30), to: Date.UTC(2026, 9, 3, 11, 0, 15, 250) }
    expect(span.write(days)).toEqual(['2026-10-03..2026-10-05'])
    expect(span.write(hours)).toEqual(['2026-10-03T09:30Z..2026-10-03T11:00:15.250Z'])
    expect(span.write(null)).toEqual([])
    for (const each of [days, hours]) expect(span.read(span.write(each))).toEqual(each)
    for (const wrong of [[], [''], ['2026-10-05..2026-10-03'], ['..2026-10-03'], ['a..b'], ['2026-10-03']]) expect(span.read(wrong)).toBeNull()
  })

  it('is read as it was written, and its default not written at all', () => {
    const status = param.oneOf(['open', 'closed', 'all'], 'open')
    expect(status.read(['closed'])).toBe('closed')
    expect(status.write('closed')).toEqual(['closed'])
    expect(status.write('open')).toEqual([])
    expect(status.read([])).toBe('open')

    const page = param.number(1, { min: 1 })
    expect(page.read(['3'])).toBe(3)
    expect(page.write(3)).toEqual(['3'])
    expect(page.write(1)).toEqual([])

    expect(param.text().read(['24150'])).toBe('24150')
    expect(param.text().write('')).toEqual([])
    expect(param.flag().read(['1'])).toBe(true)
    expect(param.flag().read([])).toBe(false)
    expect(param.flag().write(false)).toEqual([])
    expect(param.list(['open', 'late']).read(['late', 'gone', 'open'])).toEqual(['late', 'open'])
    expect(param.list().write(['a', 'b'])).toEqual(['a', 'b'])
  })

  it('takes what it cannot read for its default', () => {
    expect(param.oneOf(['open', 'closed'], 'open').read(['deleted'])).toBe('open')
    expect(param.number(1, { min: 1 }).read(['0'])).toBe(1)
    expect(param.number(1, { min: 1 }).read(['2.5'])).toBe(1)
    expect(param.number(1, { min: 1 }).read(['many'])).toBe(1)
    expect(param.number(1, { min: 1, max: 20 }).read(['21'])).toBe(1)
    expect(param.number(0.5, { whole: false }).read(['0.25'])).toBe(0.25)
    expect(param.day().read(['2026-02-30'])).toBeNull()
    expect(param.day().read(['yesterday'])).toBeNull()
  })

  it('keeps a day as the page writes it, at its midnight', () => {
    const day = param.day()
    const read = day.read(['2026-10-31'])
    expect(read?.getFullYear()).toBe(2026)
    expect(read?.getMonth()).toBe(9)
    expect(read?.getDate()).toBe(31)
    expect(day.write(read)).toEqual(['2026-10-31'])
    expect(day.write(null)).toEqual([])
  })
})

describe('a range of days kept in the address', () => {
  const range = param.range({ default: 30, today })

  it('keeps the last days as such, read again against today: a link says the same days tomorrow', () => {
    const last90 = range.read(['90'])
    expect(rangeParams(last90)).toEqual({ from: '2026-09-02', to: '2026-11-30' })
    expect(range.write(last90)).toEqual(['90'])
    const tomorrow = param.range({ default: 30, today: () => new Date(2026, 11, 1) })
    expect(rangeParams(tomorrow.read(['90']))).toEqual({ from: '2026-09-03', to: '2026-12-01' })
  })

  it('writes nothing for its default, "all" for all time, and days of its own as they are, either end open', () => {
    expect(range.write(range.read([]))).toEqual([])
    expect(rangeParams(range.read([]))).toEqual({ from: '2026-11-01', to: '2026-11-30' })
    expect(range.write(ALL_TIME)).toEqual(['all'])
    expect(range.read(['all'])).toEqual(ALL_TIME)
    const own = { from: new Date(2026, 9, 1), to: new Date(2026, 9, 31) }
    expect(range.write(own)).toEqual(['2026-10-01..2026-10-31'])
    expect(rangeParams(range.read(['2026-10-01..2026-10-31']))).toEqual({ from: '2026-10-01', to: '2026-10-31' })
    expect(rangeParams(range.read(['2026-10-01..']))).toEqual({ from: '2026-10-01', to: null })
    expect(param.range({ default: 'all', today }).write(ALL_TIME)).toEqual([])
  })

  it('takes what it cannot read for its default', () => {
    for (const garbage of ['..', 'soon', '2026-13-01..2026-10-31', '0', '1..2..3']) {
      expect(rangeParams(range.read([garbage]))).toEqual({ from: '2026-11-01', to: '2026-11-30' })
    }
  })
})

describe("a data table's state kept in the address", () => {
  const how = { filters: ['action'], pageSize: 20 }
  const first = { search: '', filters: {}, sort: null, page: 1, pageSize: 20 }

  it('is the first page, unsearched and unsorted, where the address says nothing', () => {
    expect(readTableState(new URLSearchParams('status=closed'), how)).toEqual(first)
    expect(writeTableState(new URLSearchParams('status=closed'), first, how).toString()).toBe('status=closed')
  })

  it("is read as it was written, the page's other names kept", () => {
    const state = { search: '24150', filters: { action: ['long', 'short'] }, sort: { column: 'amount', direction: 'asc' as const }, page: 3, pageSize: 50 }
    const written = writeTableState(new URLSearchParams('status=closed&page=9&action=old'), state, how)
    expect(written.toString()).toBe('status=closed&q=24150&action=long&action=short&sort=amount&order=asc&page=3&size=50')
    expect(readTableState(written, how)).toEqual(state)
  })

  it('starts with the search a link came with, until it is changed or emptied by hand', () => {
    const linked = { ...how, search: '5098' }
    const params = new URLSearchParams('find=5098')
    expect(readTableState(params, linked).search).toBe('5098')
    const emptied = writeTableState(params, first, linked)
    expect(emptied.toString()).toBe('find=5098&q=')
    expect(readTableState(emptied, linked).search).toBe('')
  })
})
