import { IconButton, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, useRemoval } from 'ioiti-ui'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'

const ALERTS = [
  { id: 'a1', name: 'Late orders', when: 'Every morning' },
  { id: 'a2', name: 'Low stock', when: 'At once' },
  { id: 'a3', name: 'Refunds over €200', when: 'At once' },
  { id: 'a4', name: 'Weekly figures', when: 'On Mondays' },
]

export default function UndoToastInATable() {
  const [alerts, setAlerts] = useState(ALERTS)
  const removal = useRemoval<(typeof ALERTS)[number]>({
    title: (alert) => `“${alert.name}” removed`,
    onRemove: (alert) => setAlerts((now) => now.filter((each) => each.id !== alert.id)),
  })
  return (
    <Table aria-label="Alerts">
      <TableHead>
        <TableRow>
          <TableHeaderCell>Alert</TableHeaderCell>
          <TableHeaderCell>Sent</TableHeaderCell>
          <TableHeaderCell>
            <span className="sr-only">Its action</span>
          </TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody removal={removal}>
        {removal.kept(alerts).map((alert) => (
          <TableRow key={alert.id}>
            <TableCell>{alert.name}</TableCell>
            <TableCell>{alert.when}</TableCell>
            <TableCell className="text-right">
              <IconButton icon={<Trash2 />} label={`Remove ${alert.name}`} onClick={() => removal.remove(alert)} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
