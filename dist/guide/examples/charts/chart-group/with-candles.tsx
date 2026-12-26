import { ChartGroup, LineChart } from 'ioiti-ui'
import { CandlestickChart } from 'ioiti-ui/candles'

const DAY = 86_400_000
const START = Date.UTC(2026, 8, 7)

/** Forty days of a share, made up, and how many of it were held. */
const DAYS = Array.from({ length: 40 }, (_, index) => {
  const open = 100 + Math.sin(index / 4) * 8 + index * 0.3
  const close = open + Math.cos(index * 1.7) * 3
  return { t: START + index * DAY, open, close, high: Math.max(open, close) + 1.4, low: Math.min(open, close) - 1.2, held: 40 + Math.floor(index / 6) * 10 }
})

export default function ChartGroupWithCandles() {
  return (
    <ChartGroup className="grid gap-6">
      <CandlestickChart aria-label="The share" height={260} data={DAYS} />
      <LineChart aria-label="Shares held" height={130} data={DAYS.map(({ t, held }) => ({ t, held }))} series={[{ key: 'held', label: 'Held' }]} area zero />
    </ChartGroup>
  )
}
