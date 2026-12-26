import { SegmentedControl } from 'ioiti-ui'
import { CandlestickChart } from 'ioiti-ui/candles'
import { useState } from 'react'

import { SHARE_WEEK } from '../../../samples/charts'

/** A moment of the week, in UTC: New York is five hours behind it in December. */
const at = (day: number, hour: number, minute = 0) => Date.UTC(2026, 11, day, hour, minute)

const MOMENTS = {
  week: { label: 'The week', focus: null },
  opening: { label: 'Monday’s opening', focus: { from: at(14, 14, 30), to: at(14, 17) } },
  halt: { label: 'The halt', focus: { from: at(16, 15), to: at(16, 18) } },
  close: { label: 'Friday’s close', focus: { from: at(18, 18, 30), to: at(18, 20, 45) } },
}
type Moment = keyof typeof MOMENTS

export default function CandlestickChartSentToAMoment() {
  const [moment, setMoment] = useState<Moment>('week')
  return (
    <div className="space-y-4">
      <SegmentedControl<Moment>
        size="sm"
        aria-label="Moment shown"
        options={(Object.keys(MOMENTS) as Moment[]).map((value) => ({ value, label: MOMENTS[value].label }))}
        value={moment}
        onChange={setMoment}
      />
      <CandlestickChart
        data={SHARE_WEEK}
        timeZone="America/New_York"
        aria-label="Acme shares, the week of 14 December, moment by moment"
        focus={MOMENTS[moment].focus}
      />
    </div>
  )
}
