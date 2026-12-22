import { CandlestickChart } from 'ioiti-ui/candles'

import { INDEX_DAY, SHARE_DAY, SHARE_TRADES, SHARE_VWAP } from '../../../samples/charts'

export default function CandlestickChartTradesAndLines() {
  return (
    <CandlestickChart
      data={SHARE_DAY}
      timeZone="America/New_York"
      aria-label="Acme shares, 18 December, and the index"
      markers={SHARE_TRADES}
      lines={[{ key: 'vwap', label: 'VWAP', kind: 'level', points: SHARE_VWAP }]}
      pane={{ label: 'Index', points: INDEX_DAY, decimals: 1 }}
      height={380}
    />
  )
}
