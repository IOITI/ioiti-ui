// What the Motion page plays: a motion each, at the press of a button.
import { AnimatePresence, motion } from 'framer-motion'
import {
  AnimatedNumber,
  Button,
  cn,
  CopyButton,
  Field,
  Freshness,
  Input,
  landOn,
  LiveList,
  LiveListItem,
  LiveValue,
  motionEntrances,
  motionTransitions,
  QueryState,
  SignedValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TextLink,
  useFormat,
  useTheme,
} from 'ioiti-ui'
import type { Material, MotionEntrance } from 'ioiti-ui'
import { Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

import { useAnswer, useLiveOrders, useShopDay } from '../samples/live'
import { ORDERS } from '../samples/tables'

/** What plays a scene, over what it plays. */
export function Scene({ controls, children }: { controls: ReactNode; children: ReactNode }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">{controls}</div>
      {children}
    </div>
  )
}

/** A row that comes, one that goes. */
export function RowsScene() {
  const { formatMoney } = useFormat()
  const { orders, receive, send } = useLiveOrders()
  return (
    <Scene
      controls={
        <>
          <Button size="sm" variant="outline" onClick={receive}>
            An order comes in
          </Button>
          <Button size="sm" variant="outline" disabled={orders.length < 6} onClick={() => send(1)}>
            The second is sent
          </Button>
        </>
      }
    >
      <LiveList aria-label="Latest orders">
        {orders.slice(0, 5).map((order) => (
          <LiveListItem key={order.id} className="flex items-baseline gap-3">
            <span className="font-mono text-muted-foreground">{order.id}</span>
            <span className="min-w-0 flex-1 truncate font-medium text-foreground">{order.customer}</span>
            <span className="tabular-nums">{formatMoney(order.amount, 'EUR')}</span>
          </LiveListItem>
        ))}
      </LiveList>
    </Scene>
  )
}

/** A figure on either side of a thousand. */
export function FigureScene() {
  const [steps, setSteps] = useState(0)
  return (
    <Scene
      controls={
        <>
          <Button size="sm" variant="outline" onClick={() => setSteps(steps + 1)}>
            Up
          </Button>
          <Button size="sm" variant="outline" onClick={() => setSteps(steps - 1)}>
            Down
          </Button>
        </>
      }
    >
      <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <AnimatedNumber value={999.9 + steps * 0.4} decimals={2} className="text-3xl font-semibold" />
        <SignedValue value={0.12 + steps * 0.04} kind="percent" animate />
      </p>
    </Scene>
  )
}

// How often its server is asked.
const EVERY = 2_000

/** A page's server, that answers or not. */
export function FreshnessScene() {
  const { formatMoney } = useFormat()
  const { query, answers, toggle } = useShopDay(EVERY)
  return (
    <Scene
      controls={
        <>
          <Button size="sm" variant="outline" onClick={toggle}>
            {answers ? 'Stop the server' : 'Start it again'}
          </Button>
          <Freshness query={query} every={EVERY} className="ml-2" />
        </>
      }
    >
      <QueryState query={query} every={EVERY} className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
        {(day) => (
          <>
            <LiveValue value={day.revenue} format={(value) => formatMoney(value)} className="text-3xl font-semibold" />
            <span className="text-sm">
              <SignedValue value={day.change} kind="percent" animate /> on yesterday
            </span>
          </>
        )}
      </QueryState>
    </Scene>
  )
}

/** A row further down a list, and a field to correct. */
export function LandingScene() {
  const { formatMoney } = useFormat()
  const rows = useRef<HTMLTableSectionElement>(null)
  const field = useRef<HTMLDivElement>(null)
  const [next, setNext] = useState(ORDERS.length - 2)
  return (
    <Scene
      controls={
        <>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              // `nearest`: the page stays where it is, the list alone scrolls.
              landOn(rows.current?.rows[next], { block: 'nearest' })
              setNext((next + 5) % ORDERS.length)
            }}
          >
            An order of the list
          </Button>
          <Button size="sm" variant="outline" onClick={() => landOn(field.current, { block: 'nearest' })}>
            The field to correct
          </Button>
          <TextLink href="/components/states/freshness#stream" className="ml-2 text-sm">
            A part elsewhere
          </TextLink>
        </>
      }
    >
      {/* The field beside the table where the card has room for both, not the window: under it in a narrow one. */}
      <div className="@container">
        <div className="grid gap-6 @min-[26rem]:grid-cols-[minmax(0,1fr)_10.5rem]">
          <Table density="compact" maxHeight="8.5rem" aria-label="Orders to land on">
            <TableHead>
              <TableRow>
                <TableHeaderCell>Order</TableHeaderCell>
                <TableHeaderCell>Customer</TableHeaderCell>
                <TableHeaderCell numeric>Amount</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody ref={rows}>
              {ORDERS.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono">{order.id}</TableCell>
                  <TableCell>{order.customer}</TableCell>
                  <TableCell numeric>{formatMoney(order.amount, 'EUR')}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {/* A little room around it, which its outline goes along. */}
          <div ref={field} className="-m-2 self-start rounded-xl p-2">
            <Field label="Postcode" htmlFor="landing-postcode">
              <Input id="landing-postcode" defaultValue="7500" />
            </Field>
          </div>
        </div>
      </div>
    </Scene>
  )
}

/** An action that says it is done. */
export function DoneScene() {
  const save = useAnswer()
  const send = useAnswer()
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button onClick={save.mutate} pending={save.isPending} loadingText="Saving" done={save.isSuccess} doneText="Saved">
        Save
      </Button>
      <Button variant="outline" onClick={send.mutate} pending={send.isPending} loadingText="Sending" done={send.isSuccess} doneText="Sent">
        Send a test
      </Button>
      <CopyButton value="2026-0042" label="Copy the order’s number" showLabel />
    </div>
  )
}

/** The lines of what is drawn on the stage: a layer, not its words. */
const Lines = ({ widths }: { widths: string[] }) => (
  <>
    {widths.map((width, index) => (
      <span key={index} className={`block h-2 rounded-full bg-foreground/10 ${width}`} />
    ))}
  </>
)

const LAYER = 'absolute space-y-2 border border-border bg-surface shadow-elevated'

/** What a role does in each look, in words: in the one shown. A role that is the same in all has one. */
type Words = string | Record<Material, string>
const wordsIn = (words: Words, material: Material) => (typeof words === 'string' ? words : words[material])

interface Role {
  id: string
  kind: string
  where: string
  arriving: Words
  leaving: Words
  /** Asked for at the press: it is the look's shown then. */
  entrance: () => MotionEntrance
  /** The layer as the stage draws it. */
  layer: string
  lines: string[]
}

const GLASS = 'easeSoft, from 98.5 %, a light along its edge'
const PEELED = 'easeExit, in 200 ms, the same way'

const ROLES: Role[] = [
  {
    id: 'floating',
    kind: 'What opens beside its trigger',
    where: 'Popovers, menus, the list of a field, the palette',
    arriving: {
      flat: 'springSnappy, 4 px from its trigger',
      glass: GLASS,
      sticker: 'easeSoft, put down turning by 3°',
      print: 'easeSoft in 150 ms, from 107 %',
    },
    leaving: { flat: 'easeExit', glass: 'easeExit', sticker: PEELED, print: 'easeExit, a fade' },
    entrance: () => motionEntrances.floating('bottom'),
    layer: 'left-1/2 top-16 -ml-24 w-48 rounded-xl p-3 glass-float glass-opens',
    lines: ['w-24', 'w-36', 'w-28'],
  },
  {
    id: 'tooltip',
    kind: 'A tooltip',
    where: 'Hint, the tips of a folded sidebar',
    arriving: 'springSnappy, 2 px from what it names',
    leaving: 'easeExit',
    entrance: () => motionEntrances.tooltip('bottom'),
    layer: 'left-1/2 top-16 -ml-14 w-28 rounded-lg px-3 py-2 glass-float',
    lines: ['w-20'],
  },
  {
    id: 'dialog',
    kind: 'A dialog',
    where: 'Dialog, ConfirmAction, the card of a tour',
    arriving: {
      flat: 'springGentle, 6 px lower',
      glass: GLASS,
      sticker: 'easeSoft, put down turning by 1°',
      print: 'easeSoft in 150 ms, from 107 %',
    },
    leaving: { flat: 'easeExit', glass: 'easeExit', sticker: PEELED, print: 'easeExit, a fade' },
    entrance: () => motionEntrances.dialog(),
    layer: 'left-1/2 top-16 -ml-32 w-64 rounded-2xl p-5 glass-float glass-opens',
    lines: ['w-32', 'w-52', 'w-44'],
  },
  {
    id: 'bar',
    kind: 'A toast, a bar over the page',
    where: 'The toasts, SaveBar, the selection basket',
    arriving: {
      flat: 'springSnappy, 16 px from its edge',
      glass: `${GLASS}, 16 px from the page’s`,
      sticker: 'easeSoft, 16 px from its edge, turning by 1°',
      print: 'easeSoft in 150 ms, 16 px from its edge, from 103 %',
    },
    leaving: {
      flat: 'easeExit, 8 px back to it',
      glass: 'easeExit, 8 px back to it',
      sticker: 'easeExit, in 200 ms, 8 px back to it',
      print: 'easeExit, a fade',
    },
    entrance: () => motionEntrances.bar('bottom'),
    layer: 'bottom-4 left-1/2 -ml-36 w-72 rounded-xl p-4 glass-float glass-opens',
    lines: ['w-40'],
  },
  {
    id: 'sheet',
    kind: 'A sheet, the drawer',
    where: 'Sheet, the sidebar on a phone',
    arriving: 'springSheet, from its side',
    leaving: 'springSheet, back to its side',
    entrance: () => ({ initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' }, transition: motionTransitions.springSheet }),
    layer: 'inset-y-0 right-0 w-56 border-y-0 border-r-0 p-5 glass-float',
    lines: ['w-28', 'w-40', 'w-36', 'w-20'],
  },
  {
    id: 'scrim',
    kind: 'A scrim',
    where: 'Behind a dialog, a sheet, the drawer, the palette',
    arriving: 'easeFast',
    leaving: 'easeExit',
    entrance: () => motionEntrances.scrim(),
    layer: 'inset-0 border-0 bg-black/40 shadow-none dark:bg-black/60',
    lines: [],
  },
]

/** How long a layer played stays before it leaves, in milliseconds. */
const STAY = 1100

/** Each role's entrance and exit, played on a stage: one press, both. */
export function RolesScene() {
  const { material } = useTheme()
  const [played, setPlayed] = useState<{ role: Role; key: number } | null>(null)
  // A key for each press: one pressed while the last still leaves comes beside it, rather than in its place.
  const presses = useRef(0)
  const play = (role: Role) => {
    presses.current += 1
    setPlayed({ role, key: presses.current })
  }
  useEffect(() => {
    if (!played) return
    const timer = window.setTimeout(() => setPlayed(null), STAY)
    return () => window.clearTimeout(timer)
  }, [played])
  return (
    <div className="space-y-4">
      <div aria-hidden className="relative h-48 overflow-hidden rounded-xl border border-border bg-surface-raised/50">
        {/* A page, and the control a layer opens from. */}
        <div className="flex justify-between p-6">
          <div className="w-1/4 space-y-2">
            <Lines widths={['w-1/2', 'w-full', 'w-3/4']} />
          </div>
          <div className="w-1/4 space-y-2">
            <Lines widths={['w-1/2', 'w-3/4', 'w-full']} />
          </div>
        </div>
        <span className="absolute left-1/2 top-6 -ml-10 h-8 w-20 rounded-lg border border-border bg-surface" />
        <AnimatePresence>
          {played && (
            <motion.div key={played.key} data-role={played.role.id} {...played.role.entrance()} className={cn(LAYER, played.role.layer)}>
              <Lines widths={played.role.lines} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <Table density="compact" aria-label="How each layer arrives and leaves">
        <TableHead>
          <TableRow>
            <TableHeaderCell>Role</TableHeaderCell>
            <TableHeaderCell>Where</TableHeaderCell>
            <TableHeaderCell>Arriving</TableHeaderCell>
            <TableHeaderCell>Leaving</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {ROLES.map((role) => (
            <TableRow key={role.id}>
              <TableCell className="whitespace-nowrap">
                <Button size="xs" variant="ghost" leftIcon={<Play />} className="-ml-2" onClick={() => play(role)}>
                  {role.kind}
                </Button>
              </TableCell>
              <TableCell>{role.where}</TableCell>
              <TableCell>{wordsIn(role.arriving, material)}</TableCell>
              <TableCell>{wordsIn(role.leaving, material)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
