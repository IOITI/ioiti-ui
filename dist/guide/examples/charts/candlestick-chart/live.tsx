import { CandlestickChart } from 'ioiti-ui/candles'
import type { Candle, CandleLive } from 'ioiti-ui/candles'
import { useEffect, useState } from 'react'

import { SHARE_DAY } from '../../../samples/charts'

const FIVE_MINUTES = 5 * 60_000

/**
 * A feed of quotes, made up: the last bar moves at each one, a new bar starts every ten. The chart is told of each
 * quote by `live`; the page is drawn again once a bar closes, with the bars so far.
 */
function useQuotes(): { bars: Candle[]; live: CandleLive } {
  const [bars, setBars] = useState(() => SHARE_DAY.slice(0, 40))
  const [feed] = useState(() => {
    const listeners = new Set<(moving: Candle[]) => void>()
    let moving: Candle[] | null = null
    return {
      live: {
        current: () => moving,
        subscribe: (listener: (moving: Candle[]) => void) => {
          listeners.add(listener)
          return () => listeners.delete(listener)
        },
      },
      tell: (bar: Candle) => {
        moving = [bar]
        listeners.forEach((listener) => listener([bar]))
      },
    }
  })

  useEffect(() => {
    let closed = SHARE_DAY.slice(0, 40)
    let last = closed[closed.length - 1]
    let bar: Candle = { t: Number(last.t) + FIVE_MINUTES, open: last.close, high: last.close, low: last.close, close: last.close, volume: 0 }
    let quotes = 0
    const timer = setInterval(() => {
      quotes += 1
      const price = Math.round((bar.close + Math.sin(quotes * 1.3) * 0.12 + (quotes % 3) * 0.02 - 0.02) * 100) / 100
      bar = { ...bar, high: Math.max(bar.high, price), low: Math.min(bar.low, price), close: price, volume: (bar.volume ?? 0) + 1_800 }
      feed.tell(bar)
      if (quotes % 10 === 0) {
        closed = [...closed, bar]
        last = bar
        setBars(closed)
        bar = { t: Number(last.t) + FIVE_MINUTES, open: last.close, high: last.close, low: last.close, close: last.close, volume: 0 }
      }
    }, 700)
    return () => clearInterval(timer)
  }, [feed])

  return { bars, live: feed.live }
}

export default function CandlestickChartLive() {
  const { bars, live } = useQuotes()
  return <CandlestickChart data={bars} live={live} timeZone="America/New_York" aria-label="Acme shares, as they trade" />
}
