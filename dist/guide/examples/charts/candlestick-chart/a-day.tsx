import { CandlestickChart } from 'ioiti-ui/candles'

import { SHARE_DAY } from '../../../samples/charts'

export default function CandlestickChartADay() {
  // The moments are the market's: New York's clock on the axis and in the readout, wherever the page is read.
  return <CandlestickChart data={SHARE_DAY} timeZone="America/New_York" aria-label="Acme shares, 18 December" />
}
