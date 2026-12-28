import { Badge, ChartGroup, LineChart, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, TextLink, useFormat } from 'ioiti-ui'

const MINUTE = 60_000
const START = Date.UTC(2026, 9, 12, 8)

/** What went wrong over a morning, made up; the last is not over. */
const INCIDENTS = [
  { id: 'INC-311', what: 'The search answers late', from: '2026-10-12T08:40:00Z', to: '2026-10-12T09:05:00Z' },
  { id: 'INC-312', what: 'The payments wait', from: '2026-10-12T09:50:00Z', to: '2026-10-12T10:20:00Z' },
  { id: 'INC-313', what: 'A disk nearly full', from: '2026-10-12T10:10:00Z', to: '2026-10-12T10:45:00Z' },
  { id: 'INC-314', what: 'The search answers late', from: '2026-10-12T11:30:00Z', to: null },
]

/** The time of an answer meanwhile, a point every five minutes: longer while something is wrong. */
const DELAYS = Array.from({ length: 49 }, (_, index) => {
  const t = START + index * 5 * MINUTE
  const wrong = INCIDENTS.filter(({ from, to }) => t >= Date.parse(from) && t <= (to ? Date.parse(to) : Infinity)).length
  return { t, delay: Math.round(42 + Math.sin(index / 3) * 6 + wrong * (46 + Math.sin(index) * 7)) }
})

export default function ChartGroupWithItsRows() {
  const { formatTime } = useFormat()
  return (
    <ChartGroup className="grid gap-5">
      <LineChart
        aria-label="The time of an answer"
        height={170}
        data={DELAYS}
        series={[{ key: 'delay', label: 'Delay' }]}
        area
        zero
        timeZone="UTC"
        formatValue={(value) => `${Math.round(value)} ms`}
      />
      <Table aria-label="What went wrong this morning">
        <TableHead>
          <TableRow>
            <TableHeaderCell>Incident</TableHeaderCell>
            <TableHeaderCell>What</TableHeaderCell>
            <TableHeaderCell numeric>From</TableHeaderCell>
            <TableHeaderCell numeric>To</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {INCIDENTS.map(({ id, what, from, to }) => (
            // How long it lasted: while the chart is read anywhere in it, the row is lit.
            <TableRow key={id} moment={{ from, to }}>
              <TableCell>
                <TextLink href={`#${id}`} variant="hover" className="font-mono">
                  {id}
                </TextLink>
              </TableCell>
              <TableCell>{what}</TableCell>
              <TableCell numeric>{formatTime(from, 'UTC')}</TableCell>
              <TableCell numeric>{to ? formatTime(to, 'UTC') : <Badge tone="warning">Still open</Badge>}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ChartGroup>
  )
}
