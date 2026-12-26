import { ChartGroup, LineChart, Playback, Table, TableBody, TableCell, TableRow } from 'ioiti-ui'
import { createRoot } from 'react-dom/client'

const MINUTE = 60_000
const at = (time: string) => Date.parse(`2026-10-12T${time}:00Z`)

/** The rounds of a shop’s vans over a day, made up. */
const ROUNDS = [
  { van: 'North', parcels: 34, from: at('08:10'), to: at('10:40') },
  { van: 'Centre', parcels: 52, from: at('08:50'), to: at('12:20') },
  { van: 'South', parcels: 28, from: at('11:20'), to: at('13:30') },
  { van: 'Airport', parcels: 41, from: at('13:10'), to: at('16:10') },
]

/** The parcels still in a van at a moment: handed over one after the other along its round. */
const left = (t: number) => ROUNDS.reduce((sum, { parcels, from, to }) => sum + (t < from ? 0 : Math.ceil(parcels * Math.max(0, 1 - (t - from) / (to - from)))), 0)
const DAY = Array.from({ length: 55 }, (_, index) => at('08:00') + index * 10 * MINUTE).map((t) => ({ t, parcels: left(t) }))

createRoot(document.getElementById('root')!).render(
  <div className="w-full p-5">
    <ChartGroup className="grid gap-4">
      <Playback from={at('08:00')} to={at('17:00')} defaultValue={at('11:50')} />
      <LineChart aria-label="Parcels on the road" height={150} data={DAY} series={[{ key: 'parcels', label: 'Parcels' }]} area zero timeZone="UTC" />
      <Table aria-label="The rounds of the day">
        <TableBody>
          {ROUNDS.map(({ van, parcels, from, to }) => (
            <TableRow key={van} moment={{ from, to }}>
              <TableCell>{van}</TableCell>
              <TableCell numeric>{parcels} parcels</TableCell>
              <TableCell numeric>
                {new Date(from).toISOString().slice(11, 16)}–{new Date(to).toISOString().slice(11, 16)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ChartGroup>
  </div>,
)
