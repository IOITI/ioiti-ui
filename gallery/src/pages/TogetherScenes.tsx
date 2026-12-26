// What the Motion page plays of what joins or leaves and makes room, and of the parts of one thing that change together: a
// motion each, at the press of a button.
import {
  AIAgentActivity,
  AIResponse,
  Breadcrumb,
  Button,
  Calendar,
  ChangeList,
  CheckList,
  Combobox,
  CopyButton,
  DonutChart,
  DragToConfirm,
  EmptyState,
  IconButton,
  InlineEdit,
  KpiTile,
  LineChart,
  MultiSelect,
  Panel,
  Popover,
  ProgressBar,
  QueryState,
  RangeSlider,
  Sidebar,
  Skeleton,
  Stepper,
  useFormat,
  useToast,
} from 'ioiti-ui'
import type { AgentActivityItemData, AIResponseStatus, Change, Check, DateRange } from 'ioiti-ui'
import { Bold, Heading1, Italic, Link, List, Package, Quote, Settings, ShoppingCart } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Scene } from './MotionScenes'

const CHANGES: Change[] = [
  { label: 'Delivery', before: 'Post', after: 'Courier' },
  { label: 'Gift wrap', after: 'Red paper' },
  { label: 'Discount', before: '5 %', after: '10 %' },
  { label: 'Note', before: 'Leave it at the desk' },
]
const TOWNS = ['Bergen', 'Ghent', 'Lyon', 'Porto', 'Turin', 'Utrecht'].map((name) => ({ value: name, label: name }))

/** Lists that something joins and leaves: changes, and the chips of a field. */
export function RoomScene() {
  const [held, setHeld] = useState([0, 2, 3])
  const [towns, setTowns] = useState(['Bergen', 'Lyon', 'Porto'])
  const missing = CHANGES.findIndex((_, index) => !held.includes(index))
  return (
    <Scene
      controls={
        <>
          <Button size="sm" variant="outline" disabled={missing < 0} onClick={() => setHeld([...held, missing].sort((a, b) => a - b))}>
            Add a change
          </Button>
          <Button size="sm" variant="outline" disabled={held.length < 2} onClick={() => setHeld(held.filter((_, at) => at !== 1))}>
            Take the second away
          </Button>
        </>
      }
    >
      <ChangeList label="Changes of the order" changes={held.map((index) => CHANGES[index])} />
      <MultiSelect aria-label="Towns served" options={TOWNS} value={towns} onChange={setTowns} />
    </Scene>
  )
}

const later = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/** Buttons that work, then say that it is done; a name edited in its place. */
export function ButtonsScene() {
  const [state, setState] = useState<'rest' | 'pending' | 'done'>('rest')
  const [printing, setPrinting] = useState(false)
  const [name, setName] = useState('Spring order')
  const print = async () => {
    setPrinting(true)
    await later(1400)
    setPrinting(false)
  }
  const send = async () => {
    setState('pending')
    await later(1200)
    setState('done')
    await later(1800)
    setState('rest')
  }
  return (
    <Scene
      controls={
        <>
          <Button size="sm" pending={state === 'pending'} done={state === 'done'} loadingText="Sending the order" doneText="Sent" onClick={() => void send()}>
            Send
          </Button>
          <Button size="sm" variant="outline" pending={printing} loadingText="Printing twelve labels" onClick={() => void print()}>
            Print
          </Button>
          <CopyButton value="2026-0042" label="Copy the number" showLabel />
        </>
      }
    >
      <div>
        <InlineEdit label="Name of the order" value={name} onSave={setName} validate={(value) => (value.trim() ? undefined : 'An order has a name.')} />
      </div>
      <DragToConfirm label="Slide to refund" confirmedLabel="Refunded" autoResetDelay={2500} />
    </Scene>
  )
}

const DAYS: Record<string, DateRange> = {
  short: { from: new Date(2026, 11, 9), to: new Date(2026, 11, 11) },
  long: { from: new Date(2026, 11, 3), to: new Date(2026, 11, 22) },
}

/** Values sent elsewhere by a button, a press on the track or a key; a drag is under the hand. */
export function ValuesScene() {
  const [hours, setHours] = useState<[number, number]>([9, 12])
  const [days, setDays] = useState(DAYS.short)
  const long = hours[1] > 12
  return (
    <Scene
      controls={
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setHours(long ? [9, 12] : [7, 20])
            setDays(long ? DAYS.short : DAYS.long)
          }}
        >
          {long ? 'A morning, three days' : 'All day, three weeks'}
        </Button>
      }
    >
      <RangeSlider label="Hours open" min={0} max={24} value={hours} onChange={setHours} />
      <Calendar mode="range" defaultMonth={new Date(2026, 11, 1)} value={days} onChange={setDays} />
    </Scene>
  )
}

const PRODUCTS = ['Paper, A4', 'Paper, A3', 'Paper, coloured', 'Pens, black', 'Pens, blue', 'Pencils', 'Envelopes', 'Stapler', 'Staples', 'Folders'].map(
  (label) => ({ value: label, label }),
)

/** A list searched: its rows at once, its edge gliding to them. */
export function SearchScene() {
  const [product, setProduct] = useState<string | null>(null)
  return (
    <Scene controls={<p className="text-sm text-muted-foreground">Open it and type “pa”, then “pap”, then “paz”.</p>}>
      <Combobox aria-label="Product" options={PRODUCTS} value={product} onChange={setProduct} searchPlaceholder="Search a product" />
    </Scene>
  )
}

const NONE: Change[] = []

/** A panel that waits for its rows, has them, then has none. */
export function LoadingScene() {
  const [shown, setShown] = useState<'rows' | 'loading' | 'none'>('rows')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const ask = (then: 'rows' | 'none') => {
    clearTimeout(timer.current)
    setShown('loading')
    timer.current = setTimeout(() => setShown(then), 900)
  }
  return (
    <Scene
      controls={
        <>
          <Button size="sm" variant="outline" onClick={() => ask('rows')}>
            Load the changes
          </Button>
          <Button size="sm" variant="outline" onClick={() => ask('none')}>
            Load none
          </Button>
        </>
      }
    >
      <Panel title="Changes of today">
        <QueryState
          query={{ isPending: shown === 'loading', error: null, data: shown === 'loading' ? undefined : shown === 'rows' ? CHANGES : NONE }}
          skeleton={<Skeleton className="h-16 w-full" />}
          isEmpty={(changes) => changes.length === 0}
          empty={<EmptyState density="compact" title="No change today" />}
        >
          {(changes) => <ChangeList label="Changes of today" changes={changes} />}
        </QueryState>
      </Panel>
    </Scene>
  )
}

const DAY = 86_400_000
const SALES = Array.from({ length: 14 }, (_, index) => ({
  t: Date.UTC(2026, 11, 10) + index * DAY,
  web: Math.round(90 + 30 * Math.sin(index / 2)),
  shop: Math.round(150 + 40 * Math.cos(index / 2.4)),
  phone: Math.round(30 + 9 * Math.sin(index)),
}))
const CHANNELS = [
  { key: 'web', label: 'Web' },
  { key: 'shop', label: 'Shop' },
  { key: 'phone', label: 'Phone' },
]

/** A series left out of a chart by its legend, and brought back. */
export function LegendScene() {
  const [rest, setRest] = useState(false)
  const shares = [
    { label: 'Web', value: 420 },
    { label: 'Shop', value: 610 },
    { label: 'Phone', value: 120 },
  ]
  return (
    <Scene
      controls={
        <>
          <Button size="sm" variant="outline" onClick={() => setRest(!rest)}>
            {rest ? 'The phone rings again' : 'The phone goes quiet'}
          </Button>
          <p className="text-sm text-muted-foreground">Then press a name of the first chart’s legend, and go over both.</p>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
        <LineChart aria-label="Orders by channel" data={SALES} series={CHANNELS} stacked timeZone="UTC" height={220} />
        <DonutChart aria-label="Shares of the channels" data={rest ? shares.slice(0, 2) : shares} centerLabel="Orders" size={160} />
      </div>
    </Scene>
  )
}

const CHECKED = ['Address', 'Stock', 'Payment']

/** An order being made ready: its counts, its tone and its checks go together. */
export function CountsScene() {
  const [step, setStep] = useState(0)
  const checks: Check[] = CHECKED.map((label, index) => ({
    id: label,
    label,
    state: index < step ? 'pass' : 'open',
    detail: index < step ? 'As it should be' : 'Not looked at yet',
  }))
  const waiting = [3, 9, 14, 21][step]
  const said: { tone: 'warning'; toneLabel: string } | { tone?: undefined; toneLabel?: undefined } =
    waiting > 10 ? { tone: 'warning', toneLabel: 'Many' } : {}
  return (
    <Scene
      controls={
        <Button size="sm" variant="outline" onClick={() => setStep((step + 1) % 4)}>
          {step === 3 ? 'Start again' : 'Next check'}
        </Button>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <KpiTile animate label="Orders waiting" value={String(waiting)} hint="for this one" {...said} />
        <CheckList label="Checks of the order" checks={checks} />
      </div>
      <ProgressBar label="Made ready" value={step} max={3} />
    </Scene>
  )
}

const STEPS: AgentActivityItemData[] = [
  { id: 'read', type: 'thinking', title: 'Reads the orders of the week', status: 'success' },
  { id: 'count', type: 'thinking', title: 'Counts those that are late', status: 'success' },
  { id: 'write', type: 'thinking', title: 'Writes what it found', status: 'success' },
]
const ANSWER = 'Two orders of the week are late. **Acme** waits for its paper, and **Birch** for a stapler that is out of stock.'
const WORDS = ANSWER.split(' ')
/** How long a step takes, and how long a word, in milliseconds. */
const [STEP_MS, WORD_MS] = [1100, 70]

/** An agent at work: its steps, then its answer. */
export function WorkScene() {
  /** How far it is: a step at a time, then a word at a time; at its end at first. */
  const [at, setAt] = useState(STEPS.length + WORDS.length)
  const written = Math.max(0, at - STEPS.length)
  const done = written >= WORDS.length
  useEffect(() => {
    if (done) return
    const timer = setTimeout(() => setAt(at + 1), at < STEPS.length ? STEP_MS : WORD_MS)
    return () => clearTimeout(timer)
  }, [at, done])
  const status: AIResponseStatus = done ? 'complete' : written > 0 ? 'streaming' : 'generating'
  return (
    <Scene
      controls={
        <Button size="sm" variant="outline" onClick={() => setAt(0)}>
          Ask again
        </Button>
      }
    >
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <AIAgentActivity isRunning={!done} activities={STEPS.slice(0, at + 1).map((step, index) => (index < at ? step : { ...step, status: 'running' }))} />
        <AIResponse
          status={status}
          content={WORDS.slice(0, written).join(' ')}
          thinking={{ label: 'Looking at the orders' }}
          sources={done ? [{ id: 'week', title: 'Orders of the week', url: '/patterns/list' }] : []}
        />
      </div>
    </Scene>
  )
}

const TOOLS = [
  { label: 'Heading', icon: <Heading1 /> },
  { label: 'Bold', icon: <Bold /> },
  { label: 'Italic', icon: <Italic /> },
  { label: 'Quotation', icon: <Quote /> },
  { label: 'List of points', icon: <List /> },
  { label: 'Link', icon: <Link /> },
]

/** Hints one after another, a popover that holds more, toasts that wait. */
export function LayersScene() {
  const toast = useToast()
  const [all, setAll] = useState(false)
  return (
    <Scene
      controls={
        <>
          <Popover
            label="Delivery"
            width={260}
            trigger={
              <Button size="sm" variant="outline">
                Delivery
              </Button>
            }
          >
            <p className="text-text-secondary">By the post, two days at most.</p>
            {all && <p className="mt-2 text-text-secondary">A parcel of more than 30 kg goes by carrier, on the day the customer chooses.</p>}
            <Button size="sm" variant="ghost" className="mt-2" onClick={() => setAll(!all)}>
              {all ? 'Less' : 'More'}
            </Button>
          </Popover>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              for (const title of ['Order sent', 'Label printed', 'Customer told']) toast({ title })
            }}
          >
            Three toasts
          </Button>
        </>
      }
    >
      <div className="flex gap-1" role="group" aria-label="Go over these, one after another">
        {TOOLS.map(({ label, icon }) => (
          <IconButton key={label} label={label} hint={label} icon={icon} />
        ))}
      </div>
    </Scene>
  )
}

const TRAIL = [{ label: 'Shop', href: '#shell' }, { label: 'Orders', href: '#shell' }, { label: '2026-0042' }, { label: 'Refund' }]

/** A sidebar that folds, a trail and steps that go further. */
export function ShellScene() {
  const { formatNumber } = useFormat()
  const [page, setPage] = useState('orders')
  const [count, setCount] = useState(38)
  const [step, setStep] = useState(1)
  return (
    <Scene
      controls={
        <>
          <Button size="sm" variant="outline" onClick={() => setCount(count + 7)}>
            Orders come in
          </Button>
          <Button size="sm" variant="outline" onClick={() => setStep((step + 1) % 3)}>
            {step === 2 ? 'Back to the start' : 'Further'}
          </Button>
        </>
      }
    >
      <div className="flex h-80 overflow-hidden rounded-xl border border-border">
        <Sidebar
          activeId={page}
          onActiveChange={setPage}
          sections={[
            {
              title: 'Shop',
              items: [
                { id: 'orders', label: 'Orders', icon: <ShoppingCart />, badge: formatNumber(count) },
                { id: 'products', label: 'Products', icon: <Package /> },
              ],
            },
            { title: 'Account', items: [{ id: 'settings', label: 'Settings', icon: <Settings /> }] },
          ]}
        />
        <div className="min-w-0 flex-1 space-y-6 p-4">
          <Breadcrumb items={TRAIL.slice(0, step + 2)} />
          <Stepper steps={[{ title: 'Asked' }, { title: 'Agreed' }, { title: 'Paid' }]} current={step} />
        </div>
      </div>
    </Scene>
  )
}
