// The charts' sample data: numbers that look random and are the same at every load (no Math.random, no clock).

import type { HeatDay, LinePoint } from 'ioiti-ui'
import type { Candle, CandleGap, CandleLinePoint, CandleMarker } from 'ioiti-ui/candles'

const DAY = 86_400_000
const HOUR = 3_600_000

/** A sequence of numbers between 0 and 1 that looks random, the same for a seed. */
function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648
    return state / 2147483648
  }
}

/** The revenue of three shops each week since May, and a shop's on average over the same weeks last year. */
export const REVENUE_BY_SHOP: LinePoint[] = (() => {
  const random = seeded(23)
  const start = Date.UTC(2026, 4, 4)
  return Array.from({ length: 26 }, (_, week) => {
    const summer = Math.sin((week / 25) * Math.PI)
    const noise = () => (random() - 0.5) * 600
    return {
      t: start + week * 7 * DAY,
      north: Math.round(4200 + week * 90 + noise()),
      harbour: Math.round(2600 + summer * 3200 + noise()),
      station: Math.round(3900 - week * 40 + noise()),
      lastYear: Math.round(3600 + summer * 900 + noise()),
    }
  })
})()

/** The delay of the orders through a day, a reading every ten minutes: two readings lost, a restart at half past noon. */
export const DELAY_READINGS: LinePoint[] = (() => {
  const random = seeded(31)
  const start = Date.UTC(2026, 9, 27, 6)
  return Array.from({ length: 72 }, (_, index) => {
    const lost = index === 40 || index === 41
    return {
      t: start + index * (HOUR / 6),
      delay: lost ? null : Math.round(120 + Math.sin(index / 7) * 40 + random() * 60 + (index > 50 ? 60 : 0)),
      orders: lost ? null : 20 + Math.round(random() * 30),
    }
  })
})()

/** Deliveries made each day over 20 weeks, fewer at weekends, none on two days the depot was shut. */
export const DELIVERIES_BY_DAY: HeatDay[] = (() => {
  const random = seeded(5)
  const end = Date.UTC(2026, 9, 23)
  return Array.from({ length: 140 }, (_, index) => {
    const date = new Date(end - (139 - index) * DAY)
    const weekend = date.getUTCDay() === 0 || date.getUTCDay() === 6
    const value = index === 61 || index === 62 ? 0 : Math.round((weekend ? 4 : 18) + random() * (weekend ? 8 : 30))
    return { date: date.toISOString().slice(0, 10), value }
  })
})()

/** The margin of each working day over 20 weeks, in euros: a gain or a loss, and the sales it came from. */
export const MARGIN_BY_DAY: HeatDay[] = (() => {
  const random = seeded(7)
  const end = Date.UTC(2026, 9, 23)
  const days: HeatDay[] = []
  for (let back = 140; back >= 0; back -= 1) {
    const date = new Date(end - back * DAY)
    if (date.getUTCDay() === 0 || date.getUTCDay() === 6) continue
    days.push({
      date: date.toISOString().slice(0, 10),
      value: Math.round((random() - 0.45) * 800) / 10,
      detail: `${1 + Math.floor(random() * 6)} sales`,
    })
  }
  return days
})()

/** Orders by weekday (a row each, Monday first) and hour (9:00 to 17:00): the shop is shut from 13:00 to 14:00. */
export const ORDERS_BY_HOUR: (number | null)[][] = (() => {
  const random = seeded(11)
  return Array.from({ length: 5 }, () => Array.from({ length: 9 }, (_, hour) => (hour === 4 ? null : Math.round(random() * 40))))
})()

const MINUTE = 60_000
const cents = (value: number) => Math.round(value * 100) / 100

/** Bars of a share from `start`, `count` of them `minutes` long, each opening where the one before closed. */
function shareBars(seed: number, start: number, count: number, minutes: number, from: number): Candle[] {
  const random = seeded(seed)
  let close = from
  return Array.from({ length: count }, (_, index) => {
    const open = close
    close = cents(open + Math.sin(index / 11) * 0.12 + (random() - 0.5) * 0.8)
    const high = cents(Math.max(open, close) + random() * 0.3)
    const low = cents(Math.min(open, close) - random() * 0.3)
    // More is traded at the open and at the close than at noon.
    const busy = 1 + (1.6 * Math.abs(index % 78 - 39)) / 39
    return { t: start + index * minutes * MINUTE, open, high, low, close, volume: Math.round((14_000 + random() * 8_000) * busy) }
  })
}

/** A day of a share traded in New York, a bar every five minutes from 09:30 to 16:00 (14:30 to 21:00 in UTC). */
export const SHARE_DAY: Candle[] = shareBars(5, Date.UTC(2026, 11, 18, 14, 30), 78, 5, 182.4)

/** The price the day's shares were traded at on average, each weighted by what traded (VWAP), bar by bar. */
export const SHARE_VWAP: CandleLinePoint[] = (() => {
  let paid = 0
  let traded = 0
  return SHARE_DAY.map((bar) => {
    paid += ((bar.high + bar.low + bar.close) / 3) * (bar.volume ?? 0)
    traded += bar.volume ?? 0
    return { t: bar.t, value: cents(paid / traded) }
  })
})()

/** The market's index over the same day: the share follows it, loosely. */
export const INDEX_DAY: CandleLinePoint[] = SHARE_DAY.map((bar, index) => ({
  t: bar.t,
  value: Math.round((21_480 + (bar.close - 182.4) * 34 + Math.sin(index / 4) * 5) * 10) / 10,
}))

/** Two trades of the day: forty shares bought at 10:15, sold at 12:10, each at its price. */
export const SHARE_TRADES: CandleMarker[] = [
  { t: SHARE_DAY[9].t, label: 'Bought 40', position: 'below', shape: 'arrowUp', tone: 'success', price: SHARE_DAY[9].low },
  { t: SHARE_DAY[32].t, label: 'Sold 40', position: 'above', shape: 'arrowDown', tone: 'danger', price: SHARE_DAY[32].high },
]

/**
 * The same share by range bars, a new one each time its price has moved by half a point: each lasts as long as that
 * took, from a few seconds at the opening to minutes. `t` is a place on the axis alone, when the bar began.
 */
export const SHARE_RANGE_BARS: Candle[] = (() => {
  const random = seeded(9)
  const RANGE = 0.5
  let from = Date.UTC(2026, 11, 18, 14, 30)
  let open = 182.4
  return Array.from({ length: 64 }, (_, index) => {
    const up = random() < 0.52
    const close = cents(open + (up ? RANGE : -RANGE) * (0.7 + random() * 0.3))
    const low = up ? cents(close - RANGE) : close
    const lasted = Math.round(8 + index * 4 + random() * 160) * 1000
    const bar = { t: from, open, high: cents(low + RANGE), low, close, period: { from, to: from + lasted } }
    from += lasted
    open = close
    return bar
  })
})()

/**
 * A week of the same share, a bar every quarter of an hour, Monday 14 to Friday 18 December: on Wednesday, trading
 * stopped from 11:00 to 12:00 (four moments with no bar).
 */
export const SHARE_WEEK: (Candle | CandleGap)[] = (() => {
  const days = [14, 15, 16, 17, 18].map((day, index) => shareBars(20 + index, Date.UTC(2026, 11, day, 14, 30), 26, 15, 176 + index * 1.6))
  const halt = { from: Date.UTC(2026, 11, 16, 16), to: Date.UTC(2026, 11, 16, 17) }
  return days.flat().map((bar) => (Number(bar.t) >= halt.from && Number(bar.t) < halt.to ? { t: bar.t } : bar))
})()
