import { ChartGroup, KpiTile, LineChart, Playback, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, useFormat, usePlayedMoment } from 'ioiti-ui'

const MINUTE = 60_000
const at = (time: string) => Date.parse(`2026-10-12T${time}:00Z`)
const [OPENS, CLOSES] = [at('08:00'), at('17:00')]

/** The rounds of a shop's vans over a day, made up. */
const ROUNDS = [
  { van: 'North', parcels: 34, from: at('08:10'), to: at('10:40') },
  { van: 'Centre', parcels: 52, from: at('08:50'), to: at('12:20') },
  { van: 'South', parcels: 28, from: at('11:20'), to: at('13:30') },
  { van: 'Airport', parcels: 41, from: at('13:10'), to: at('16:10') },
]

/** The parcels handed over at a moment, one after the other along each round. */
const delivered = (t: number) => ROUNDS.reduce((sum, { parcels, from, to }) => sum + Math.floor(parcels * Math.max(0, Math.min(1, (t - from) / (to - from)))), 0)
const onTheRoad = (t: number) => ROUNDS.reduce((sum, { parcels, from }) => sum + (t >= from ? parcels : 0), 0) - delivered(t)
const DAY = Array.from({ length: 55 }, (_, index) => OPENS + index * 10 * MINUTE).map((t) => ({ t, parcels: onTheRoad(t) }))
const ALL = delivered(CLOSES)

/** The figure of the moment: a component of its own, the only one drawn again as the day goes by. */
function SoFar() {
  const moment = usePlayedMoment()
  const { formatNumber } = useFormat()
  return <KpiTile label="Delivered" value={formatNumber(delivered(moment ?? CLOSES))} hint={moment === null ? 'all day' : `so far, of ${ALL}`} />
}

export default function ADayPlayed() {
  const { formatTime } = useFormat()
  const time = (t: number) => formatTime(new Date(t).toISOString(), 'UTC').slice(0, 5)
  return (
    <ChartGroup className="grid gap-5">
      <Playback from={OPENS} to={CLOSES} timeZone="UTC" />
      <SoFar />
      <LineChart aria-label="Parcels on the road" height={170} data={DAY} series={[{ key: 'parcels', label: 'Parcels' }]} area zero timeZone="UTC" />
      <Table aria-label="The rounds of the day">
        <TableHead>
          <TableRow>
            <TableHeaderCell>Van</TableHeaderCell>
            <TableHeaderCell numeric>Parcels</TableHeaderCell>
            <TableHeaderCell numeric>Out</TableHeaderCell>
            <TableHeaderCell numeric>Back</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {ROUNDS.map(({ van, parcels, from, to }) => (
            <TableRow key={van} moment={{ from, to }}>
              <TableCell>{van}</TableCell>
              <TableCell numeric>{parcels}</TableCell>
              <TableCell numeric>{time(from)}</TableCell>
              <TableCell numeric>{time(to)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ChartGroup>
  )
}
