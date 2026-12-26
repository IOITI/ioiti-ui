import { ChartGroup, LineChart, Section } from 'ioiti-ui'
import { createRoot } from 'react-dom/client'

const HOUR = 3_600_000
const START = Date.UTC(2026, 9, 12)

/** Two days of a shop’s server, an hour each, made up. */
const HOURS = Array.from({ length: 48 }, (_, index) => {
  const busy = Math.max(0, Math.sin(((index % 24) / 24) * Math.PI * 2 - 2))
  return { t: START + index * HOUR, visits: Math.round(120 + busy * 640), delay: Math.round(38 + busy * 46 + (index === 33 ? 90 : 0)), errors: index === 33 ? 14 : Math.round(busy * 2) }
})

function ChartGroupReadTogether() {
  return (
    <ChartGroup defaultSpan={null} className="grid gap-3">
      <Section title="Visits an hour">
        <LineChart aria-label="Visits an hour" height={96} data={HOURS} series={[{ key: 'visits', label: 'Visits' }]} area zero />
      </Section>
      <Section title="Delay of an answer">
        <LineChart aria-label="Delay of an answer" height={96} data={HOURS} series={[{ key: 'delay', label: 'Delay' }]} zero formatValue={(value) => `${Math.round(value)} ms`} />
      </Section>
      <Section title="Errors">
        <LineChart aria-label="Errors an hour" height={96} data={HOURS} series={[{ key: 'errors', label: 'Errors' }]} zero />
      </Section>
    </ChartGroup>
  )
}

createRoot(document.getElementById('root')!).render(
  <div className="w-full p-5">
    <ChartGroupReadTogether />
  </div>,
)
