// What the Motion page plays of what stays and moves to its new place, what opens from where it is, and what answers under
// the hand: a motion each, at the press of a button.
import {
  Badge,
  BarChart,
  Button,
  DescriptionList,
  Dialog,
  Disclosure,
  DropdownMenu,
  Field,
  Input,
  KpiTile,
  LineChart,
  materialName,
  MATERIALS,
  MultiSelect,
  RequestStatus,
  SegmentedControl,
  SelectMenu,
  Sparkline,
  StatusBadge,
  TabPanel,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Tabs,
  TextLink,
  useFormat,
  useMessages,
  useTheme,
  useToast,
} from 'ioiti-ui'
import type { BadgeTone, HealthStatus, Material, RequestLifecycleStatus } from 'ioiti-ui'
import { useEffect, useState } from 'react'

import { useGalleryMotion } from '../motion-context'
import { Scene } from './MotionScenes'

const HOUR = 3_600_000
const FIRST = Date.UTC(2026, 11, 24, 6)

/** What a shop took in an hour: more at noon and in the evening, much more in a busy one. */
const hourOf = (index: number, busy = false) => {
  const orders = Math.round(24 + 12 * Math.sin(index / 1.9) + 7 * Math.sin(index * 2.3)) * (busy ? 3 : 1)
  return { t: FIRST + index * HOUR, orders, revenue: orders * (46 + ((index * 7) % 13)) }
}

const HOURS = Array.from({ length: 12 }, (_, index) => hourOf(index))

/** Charts whose window moves on by an hour, their scale with it where the hour is a busy one. */
export function ChartsScene() {
  const { formatMoney } = useFormat()
  const [{ hours }, setDay] = useState({ hours: HOURS, passed: HOURS.length })
  const pass = (busy: boolean) => setDay((day) => ({ hours: [...day.hours.slice(1), hourOf(day.passed, busy)], passed: day.passed + 1 }))
  const clock = (t: number) => `${String(new Date(t).getUTCHours()).padStart(2, '0')}:00`
  const last = hours[hours.length - 1]
  return (
    <Scene
      controls={
        <>
          <Button size="sm" variant="outline" onClick={() => pass(false)}>
            An hour passes
          </Button>
          <Button size="sm" variant="outline" onClick={() => pass(true)}>
            A busy hour
          </Button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_14rem]">
        <LineChart
          aria-label="Revenue by hour"
          data={hours.map(({ t, revenue }) => ({ t, revenue }))}
          series={[{ key: 'revenue', label: 'Revenue' }]}
          area
          timeZone="UTC"
          height={200}
          formatValue={(value) => formatMoney(value, 'EUR')}
        />
        <BarChart aria-label="Orders by hour" data={hours.map(({ t, orders }) => ({ label: clock(t), orders }))} series={[{ key: 'orders', label: 'Orders' }]} height={200} />
        <KpiTile
          animate
          label={`Revenue at ${clock(last.t)}`}
          value={formatMoney(last.revenue, 'EUR')}
          change={(last.revenue / hours[hours.length - 2].revenue - 1) * 100}
          hint="on the hour before"
        >
          <Sparkline values={hours.map((hour) => hour.revenue)} width={180} height={40} label="Revenue by hour" />
        </KpiTile>
      </div>
    </Scene>
  )
}

/** An order, the server that sends it and what was asked of it, each one step further on. */
const STEPS: { order: string; tone: BadgeTone; server: HealthStatus; request: RequestLifecycleStatus; title: string; description: string }[] = [
  { order: 'Placed', tone: 'neutral', server: 'ok', request: 'processing', title: 'Sending the refund', description: 'It leaves in a moment.' },
  { order: 'Being packed', tone: 'info', server: 'warning', request: 'verifying', title: 'Waiting for the bank', description: 'It has the refund, and answers within a minute.' },
  { order: 'Late', tone: 'warning', server: 'down', request: 'unknown', title: 'No news of the refund', description: 'The bank has not answered. It may have gone through.' },
  { order: 'Delivered', tone: 'success', server: 'ok', request: 'success', title: 'Refund sent', description: 'The customer has it within two days.' },
]

/** States that become the next one in their place, and one that comes into the top bar. */
export function StatesScene() {
  const [step, setStep] = useState(0)
  const { alarmed, setAlarmed } = useGalleryMotion()
  useEffect(() => () => setAlarmed(false), [setAlarmed])
  const { order, tone, server, request, title, description } = STEPS[step]
  return (
    <Scene
      controls={
        <>
          <Button size="sm" variant="outline" onClick={() => setStep((step + 1) % STEPS.length)}>
            Next step
          </Button>
          <Button size="sm" variant="outline" onClick={() => setAlarmed(!alarmed)}>
            {alarmed ? 'All is well again' : 'Payments go down'}
          </Button>
        </>
      }
    >
      <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        <span className="font-mono text-muted-foreground">2026-0042</span>
        <Badge tone={tone} dot pulse={tone === 'info'} done={tone === 'success'}>
          {order}
        </Badge>
        <StatusBadge status={server} />
      </p>
      <RequestStatus status={request} title={title} description={description} subject="2026-0042, €84.00" />
    </Scene>
  )
}

const VIEWS = [
  { id: 'summary', label: 'Summary' },
  { id: 'lines', label: 'Lines', badge: 4 },
  { id: 'note', label: 'Note' },
]

const LINES = [
  { term: 'Paper, A4', details: '2 boxes' },
  { term: 'Stapler', details: '1' },
  { term: 'Pens, black', details: '1 box' },
  { term: 'Envelopes', details: '3 packs' },
]

/** An order whose views are not of one height, a field that is refused, a part that opens, a dialog that says more. */
export function SizesScene() {
  const [view, setView] = useState('summary')
  const [refused, setRefused] = useState(false)
  const [open, setOpen] = useState(false)
  const [lines, setLines] = useState(false)
  return (
    <Scene
      controls={
        <>
          <Button size="sm" variant="outline" onClick={() => setRefused(!refused)}>
            {refused ? 'Put it right' : 'Refuse the address'}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setLines(false)
              setOpen(true)
            }}
          >
            Open the order
          </Button>
        </>
      }
    >
      <div className="grid gap-x-8 gap-y-6 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <Tabs label="Views of the order" renderContent={false} tabs={VIEWS} value={view} onChange={setView} />
          <TabPanel tabs={VIEWS} value={view}>
            {view === 'summary' && (
              <DescriptionList
                items={[
                  { term: 'Customer', details: 'Acme' },
                  { term: 'Total', details: '€1,840.00' },
                ]}
              />
            )}
            {view === 'lines' && <DescriptionList items={LINES} />}
            {view === 'note' && <p className="text-sm text-text-secondary">Leave it at the desk: the shop closes at noon.</p>}
          </TabPanel>
        </div>
        <div className="flex flex-col gap-4">
          <Field
            label="Delivery address"
            description="Where the parcel goes."
            error={refused && 'No street of this name in this town.'}
          >
            <Input defaultValue="4 Mill Street" autoComplete="off" />
          </Field>
          <Disclosure summary="How it is sent">
            <p>By the post, two days at most. A parcel of more than 30 kg goes by carrier, on the day the customer chooses.</p>
          </Disclosure>
        </div>
      </div>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        size="sm"
        title="Order 2026-0164"
        description="Acme, €1,840.00."
        footer={
          <Button size="sm" variant="outline" onClick={() => setLines(!lines)}>
            {lines ? 'Hide the lines' : 'Show the lines'}
          </Button>
        }
      >
        {lines && <DescriptionList items={LINES} />}
      </Dialog>
    </Scene>
  )
}

const CARRIERS = [
  { value: 'post', label: 'Post', description: 'Two days at most' },
  { value: 'carrier', label: 'Carrier', description: 'On the day the customer chooses' },
  { value: 'courier', label: 'Courier', description: 'Within the hour, in town' },
  { value: 'shop', label: 'At the shop' },
]

/** What answers under the hand, in use: the ground of a list, under the pointer or the arrows, and the ring of the focus. */
export function HandScene() {
  const [columns, setColumns] = useState(['customer', 'total'])
  const column = (id: string, label: string) => ({
    type: 'checkbox' as const,
    label,
    checked: columns.includes(id),
    onCheckedChange: (checked: boolean) => setColumns((now) => (checked ? [...now, id] : now.filter((each) => each !== id))),
  })
  return (
    <div className="flex flex-wrap items-end gap-4">
      <DropdownMenu
        label="Columns of the orders"
        trigger={<Button variant="outline">Columns</Button>}
        items={[
          column('customer', 'Customer'),
          column('total', 'Total'),
          column('carrier', 'Carrier'),
          column('paid', 'Paid on'),
          { type: 'separator' },
          { label: 'Hide them all', tone: 'danger', onSelect: () => setColumns([]) },
        ]}
      />
      <SelectMenu label="Sent by" options={CARRIERS} defaultValue="carrier" className="w-64 max-w-full" />
      <MultiSelect label="Also possible" options={CARRIERS} defaultValue={['post']} className="w-64 max-w-full" />
    </div>
  )
}

/** What each look is made of, and so how what opens moves in it. */
const MADE_OF: Record<Material, string> = {
  flat: 'It grows from what opened it, a few pixels away, and shrinks as it goes.',
  glass: 'It comes forward, slowly, and a light goes once along its edge.',
  sticker: 'It is put down from the upper right, turning, its relief closing under it. Closed, it is peeled off.',
  print: 'It is stamped on the page, at once, and fades away.',
}

/** What opens over the page, in the look chosen here: the gallery's own, as chosen in the top bar. */
export function LooksScene() {
  const { material, setMaterial } = useTheme()
  const { look } = useMessages()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  return (
    <Scene
      controls={
        <SegmentedControl
          label="Material"
          size="sm"
          value={material}
          onChange={setMaterial}
          options={MATERIALS.map((value) => ({ value, label: materialName(value, look) }))}
        />
      }
    >
      <p className="text-sm text-muted-foreground">{MADE_OF[material]}</p>
      <div className="flex flex-wrap items-center gap-2">
        <DropdownMenu
          label="Actions on the order"
          trigger={<Button variant="outline">A menu</Button>}
          items={[
            { label: 'Print the slip', onSelect: () => {} },
            { label: 'Send it again', onSelect: () => {} },
            { type: 'separator' },
            { label: 'Cancel the order', tone: 'danger', onSelect: () => {} },
          ]}
        />
        <Button variant="outline" onClick={() => setOpen(true)}>
          A dialog
        </Button>
        <Button variant="outline" onClick={() => toast({ title: 'Order 2026-0164 sent', tone: 'success' })}>
          A toast
        </Button>
      </div>
      <Dialog open={open} onOpenChange={setOpen} size="sm" title="Order 2026-0164" description="Acme, €1,840.00.">
        <DescriptionList items={LINES} />
      </Dialog>
    </Scene>
  )
}

/** Orders of the patterns' shop, named here as their pages name them. */
const LATEST = [
  { id: '2026-0164', customer: 'Acme' },
  { id: '2026-0163', customer: 'Globex' },
  { id: '2026-0162', customer: 'Initech' },
]

/** Rows that open their pages, in the gallery itself: the browser's Back comes back here. */
export function OpeningScene() {
  return (
    <Table density="compact" aria-label="The latest orders">
      <TableHead>
        <TableRow>
          <TableHeaderCell>Order</TableHeaderCell>
          <TableHeaderCell>Customer</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {LATEST.map(({ id, customer }) => (
          <TableRow key={id}>
            <TableCell>
              <TextLink variant="hover" href={`/patterns/list/${id}`}>
                {id}
              </TextLink>
            </TableCell>
            <TableCell>{customer}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
