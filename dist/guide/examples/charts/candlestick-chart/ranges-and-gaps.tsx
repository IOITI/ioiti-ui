import { CandlestickChart } from 'ioiti-ui/candles'

import { SHARE_WEEK } from '../../../samples/charts'

const DAY = 86_400_000

export default function CandlestickChartRangesAndGaps() {
  return (
    <CandlestickChart
      data={SHARE_WEEK}
      timeZone="America/New_York"
      aria-label="Acme shares, the week of 14 December"
      ranges={[
        { value: 'day', label: '1D', span: DAY },
        { value: 'two-days', label: '2D', span: 2 * DAY },
        { value: 'week', label: 'Week' },
      ]}
      defaultRange="two-days"
    />
  )
}
