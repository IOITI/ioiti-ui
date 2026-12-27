import { Matrix } from 'ioiti-ui'

const CHANNELS = [
  { id: 'web', label: 'Online' },
  { id: 'shop', label: 'In shop' },
  { id: 'phone', label: 'By phone' },
]
const WEEKS = [40, 41, 42, 43, 44].map((week) => ({ id: String(week), label: `Week ${week}` }))
const ORDERS: Record<string, number[]> = { web: [182, 204, 251, 238, 290], shop: [96, 88, 104, 91, 120], phone: [22, 18, 25, 14, 19] }

export default function MatrixCounts() {
  return (
    <Matrix
      aria-label="Orders by channel and week"
      scale="unsigned"
      rows={CHANNELS}
      columns={WEEKS}
      value={(channel, week) => ORDERS[channel]?.[Number(week) - 40]}
      corner="Channel ↓ · Week →"
    />
  )
}
