import { LineChart } from 'ioiti-ui'

const MINUTE = 60_000
const START = Date.UTC(2026, 9, 12)

/** A day of a server’s answers, one a minute, made up: busy in the afternoon, and slow for a while before three. */
const ANSWERS = Array.from({ length: 1440 }, (_, minute) => {
  const busy = Math.max(0, Math.sin(((minute - 420) / 1020) * Math.PI))
  const slow = minute > 870 && minute < 895 ? 130 * Math.sin(((minute - 870) / 25) * Math.PI) : 0
  return { t: START + minute * MINUTE, delay: Math.round(42 + busy * 60 + Math.sin(minute / 9) * 5 + Math.sin(minute / 3.7) * 4 + slow) }
})

export default function LineChartOverview() {
  return (
    <LineChart
      aria-label="Delay of an answer"
      data={ANSWERS}
      series={[{ key: 'delay', label: 'Delay' }]}
      area
      zero
      formatValue={(value) => `${Math.round(value)} ms`}
      overview
      defaultSpan={{ from: START + 13 * 60 * MINUTE, to: START + 16 * 60 * MINUTE }}
    />
  )
}
