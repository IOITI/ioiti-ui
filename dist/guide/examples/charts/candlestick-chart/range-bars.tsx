import { CandlestickChart } from 'ioiti-ui/candles'

import { SHARE_RANGE_BARS } from '../../../samples/charts'

export default function CandlestickChartRangeBars() {
  return (
    <CandlestickChart
      data={SHARE_RANGE_BARS}
      timeZone="America/New_York"
      aria-label="Acme shares, 18 December, a bar every half point"
      markers={[{ t: '2026-12-18T15:04:30Z', label: 'Bought 40', position: 'below', shape: 'arrowUp', tone: 'success' }]}
    />
  )
}
