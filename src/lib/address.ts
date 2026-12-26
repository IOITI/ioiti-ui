// What a page keeps in its address (its query: `?status=closed&period=30&page=2`), read and written by value: a reload,
// the browser's Back or a link sent to someone shows the same page. Pure, and no router's: the router's adapter
// (ioiti-ui/react-router's useAddressParam, useAddressRange, useAddressTable) reads and writes the address with them.
import type { DataTableState } from '../components/ui/advanced-data-table.js'
import type { DateRange } from '../components/ui/calendar.js'

import type { ChartSpan } from './chart-group.js'
import { ALL_TIME, lastDays, rangeParams } from './dateRange.js'
import { toIsoDay } from './format.js'

/**
 * How one value is kept under one name of the address: read from what the name holds (none, one, or several values),
 * and written back as what it should hold. What equals its default is not written: an address stays short, and a
 * page opened without it shows what it shows by default.
 */
export interface AddressCodec<T> {
  /** The value the name's values say; its default where they say nothing it knows. */
  read: (values: readonly string[]) => T
  /** The values the name should hold for it: none for its default. */
  write: (value: T) => readonly string[]
}

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/

/** A day written `2026-10-31`, as a date at its midnight where the page is; null for anything else. */
function dayOf(text: string): Date | null {
  const match = DAY.exec(text)
  if (!match) return null
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  return toIsoDay(date) === text ? date : null
}

/** What a range of days is kept as: some of the last days (`30`), all time (`all`), or its own days (`2026-10-01..2026-10-31`). */
export interface RangeCodecOptions {
  /** The range where the address says none: so many of the last days, or all time. 30 days by default. */
  default?: number | 'all'
  /** The numbers of last days kept as such (`period=30`, read again against today): DateRangeFilter's, 7, 30 and 90. */
  presets?: readonly number[]
  /** Today, for the last days: the clock's by default. */
  today?: () => Date
}

const MOMENT = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d{3})?)?Z)?$/

/** A moment as short as it can be said, in UTC: `2026-10-03`, `2026-10-03T09:30Z`. */
const momentText = (moment: number) => new Date(moment).toISOString().replace(/(:00)?\.000Z$/, 'Z').replace(/T00:00Z$/, '')
const momentOf = (text: string) => (MOMENT.test(text) ? Date.parse(text) : Number.NaN)

const PRESET_DAYS = [7, 30, 90] as const

/** How a value of each kind is kept in the address. Make each once, outside the component that reads it. */
export const param = {
  /** Words as they are written (a search); `fallback` (nothing by default) is not written. */
  text(fallback = ''): AddressCodec<string> {
    return {
      read: (values) => values[0] ?? fallback,
      write: (value) => (value === fallback ? [] : [value]),
    }
  },

  /** One of some values (a tab, a status): `fallback` for anything else, and not written. */
  oneOf<const V extends string>(values: readonly V[], fallback: V): AddressCodec<V> {
    return {
      read: (given) => values.find((value) => value === given[0]) ?? fallback,
      write: (value) => (value === fallback ? [] : [value]),
    }
  },

  /** A number (a page, a number of hours), whole unless said otherwise, between `min` and `max`: `fallback` outside them. */
  number(fallback: number, { min = -Infinity, max = Infinity, whole = true }: { min?: number; max?: number; whole?: boolean } = {}): AddressCodec<number> {
    return {
      read: (values) => {
        const number = values[0] === undefined || values[0].trim() === '' ? Number.NaN : Number(values[0])
        const fits = Number.isFinite(number) && (!whole || Number.isInteger(number)) && number >= min && number <= max
        return fits ? number : fallback
      },
      write: (value) => (value === fallback ? [] : [String(value)]),
    }
  },

  /** Something on or off (`?archived=1`): off by default, and not written. */
  flag(): AddressCodec<boolean> {
    return {
      read: (values) => values.length > 0 && values[0] !== '0' && values[0] !== 'false',
      write: (value) => (value ? ['1'] : []),
    }
  },

  /** Several values under one name (`?state=open&state=late`), in their order; held to `values` where they are given. */
  list<const V extends string = string>(values?: readonly V[]): AddressCodec<V[]> {
    return {
      read: (given) => given.filter((value): value is V => !values || values.includes(value as V)),
      write: (value) => value,
    }
  },

  /** A day (`2026-10-31`), at its midnight where the page is; `fallback` (none by default) is not written. */
  day(fallback: Date | null = null): AddressCodec<Date | null> {
    const fallbackDay = fallback ? toIsoDay(fallback) : null
    return {
      read: (values) => (values[0] === undefined ? null : dayOf(values[0])) ?? fallback,
      write: (value) => {
        const day = value ? toIsoDay(value) : null
        return day === fallbackDay || day === null ? [] : [day]
      },
    }
  },

  /**
   * A range of days, as DateRangeFilter gives it: so many of the last days kept as such (`30`, read again against
   * today, so that a link says "the last 30 days" tomorrow too), all time (`all`), or days of its own
   * (`2026-10-01..2026-10-31`, either end open).
   */
  range({ default: fallback = 30, presets = PRESET_DAYS, today = () => new Date() }: RangeCodecOptions = {}): AddressCodec<DateRange> {
    const resolve = (kept: number | 'all'): DateRange => (kept === 'all' ? ALL_TIME : lastDays(kept, today()))
    const keptOf = (range: DateRange): string => {
      if (!range.from && !range.to) return 'all'
      const days = rangeParams(range)
      const preset = presets.find((count) => {
        const last = rangeParams(lastDays(count, today()))
        return last.from === days.from && last.to === days.to
      })
      return preset === undefined ? `${days.from ?? ''}..${days.to ?? ''}` : String(preset)
    }
    const fallbackKept = String(fallback)
    return {
      read: (values) => {
        const kept = values[0]
        if (kept === undefined) return resolve(fallback)
        if (kept === 'all') return ALL_TIME
        if (/^\d+$/.test(kept) && Number(kept) > 0) return resolve(Number(kept))
        const [from, to, ...more] = kept.split('..')
        if (more.length > 0 || to === undefined) return resolve(fallback)
        const range = { from: from ? dayOf(from) : null, to: to ? dayOf(to) : null }
        // Garbage at an end, or no end at all: the default.
        if ((from && !range.from) || (to && !range.to) || (!range.from && !range.to)) return resolve(fallback)
        return range
      },
      write: (range) => {
        const kept = keptOf(range)
        return kept === fallbackKept ? [] : [kept]
      },
    }
  },

  /** The stretch of time a chart shows (`2026-10-03..2026-10-05`, moments in UTC); the whole, `null`, is not written. */
  span(): AddressCodec<ChartSpan | null> {
    return {
      read: (values) => {
        const [from, to, ...more] = (values[0] ?? '').split('..').map(momentOf)
        return more.length === 0 && from < to ? { from, to } : null
      },
      write: (span) => (span ? [`${momentText(span.from)}..${momentText(span.to)}`] : []),
    }
  },
}

/** How a data table's state is kept in the address: its search, its filters, its sort, its page and its size. */
export interface TableAddressOptions {
  /** The ids of the columns that filter: each is a name of its own, given once for each value chosen. */
  filters?: readonly string[]
  /** The rows of a page where the address says nothing. */
  pageSize: number
  /** What the search starts with where the address has no `q` (a link that looks for one row). */
  search?: string
}

// The names a table's state takes, beside its filters' own.
const TABLE_NAMES = ['q', 'sort', 'order', 'page', 'size']

/**
 * A data table's state as the address says it: `?q=24150&action=long&sort=amount&order=asc&page=3&size=50`. What it
 * does not say is as at first.
 */
export function readTableState(params: URLSearchParams, { filters = [], pageSize, search = '' }: TableAddressOptions): DataTableState {
  const sort = params.get('sort')
  const whole = (name: string) => param.number(0, { min: 1 }).read(params.getAll(name)) || undefined
  const chosen: Record<string, string[]> = {}
  for (const id of filters) {
    const values = params.getAll(id)
    if (values.length > 0) chosen[id] = values
  }
  return {
    // An empty `q` is a search emptied by hand: not the one a link came with.
    search: params.get('q') ?? search,
    filters: chosen,
    sort: sort ? { column: sort, direction: params.get('order') === 'asc' ? 'asc' : 'desc' } : null,
    page: whole('page') ?? 1,
    pageSize: whole('size') ?? pageSize,
  }
}

/** The address's names with a data table's state written among them; the page's other names are kept as they are. */
export function writeTableState(params: URLSearchParams, state: DataTableState, { filters = [], pageSize, search = '' }: TableAddressOptions): URLSearchParams {
  const next = new URLSearchParams(params)
  for (const name of [...TABLE_NAMES, ...filters]) next.delete(name)
  if (state.search !== search) next.set('q', state.search)
  for (const id of filters) for (const value of state.filters[id] ?? []) next.append(id, value)
  if (state.sort) {
    next.set('sort', state.sort.column)
    next.set('order', state.sort.direction)
  }
  if (state.page > 1) next.set('page', String(state.page))
  if (state.pageSize !== undefined && state.pageSize !== pageSize) next.set('size', String(state.pageSize))
  return next
}
