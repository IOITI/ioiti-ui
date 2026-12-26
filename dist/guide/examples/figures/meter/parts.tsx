import { ChartLegend, Meter } from 'ioiti-ui'

// What fills a disk of 50 GB, kind by kind: the first four in the compare colours, the two after them one grey segment.
const DISK = 50
const KINDS = [
  { label: 'Photos', size: 14 },
  { label: 'Apps', size: 9.5 },
  { label: 'Mail', size: 6 },
  { label: 'Music', size: 4.5 },
  { label: 'Documents', size: 2 },
  { label: 'System', size: 1.5 },
]
const COLOURS = ['var(--chart-compare-1)', 'var(--chart-compare-2)', 'var(--chart-compare-3)', 'var(--chart-compare-4)']

export default function MeterParts() {
  const used = KINDS.reduce((sum, kind) => sum + kind.size, 0)
  return (
    <div className="max-w-md space-y-3">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-muted-foreground">Storage used</span>
        <span className="tabular-nums">
          {used} of {DISK} GB
        </span>
      </div>
      <Meter ratio={used / DISK} label="Storage used" parts={KINDS.map((kind) => ({ label: kind.label, ratio: kind.size / DISK }))} />
      <ChartLegend items={KINDS.map((kind, index) => ({ label: kind.label, color: COLOURS[index] ?? 'var(--chart-muted)', value: `${kind.size} GB` }))} />
    </div>
  )
}
