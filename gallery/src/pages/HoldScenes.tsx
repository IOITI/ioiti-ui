// What the Motion page plays of what is held and of what an application's own markup takes: the rest are examples of the
// components' own pages.
import { Button, Fold, ItemList, useToast, Views } from 'ioiti-ui'
import { useRef, useState } from 'react'

import { Scene } from './MotionScenes'

/** A toast to push away. */
export function SweepScene() {
  const toast = useToast()
  return (
    <Scene
      controls={
        <>
          <Button size="sm" variant="outline" onClick={() => toast({ title: 'Export ready', description: 'orders-2026-10-26.csv', tone: 'success' })}>
            Show a toast
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => toast({ title: 'The export failed', description: 'Code E-4417: the disk is full', tone: 'danger' })}
          >
            Show an error
          </Button>
        </>
      }
    >
      <p className="text-sm text-muted-foreground">With a mouse, a drag that starts on its words selects them: an error can be copied.</p>
    </Scene>
  )
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday']

/** A fold, two views and a list, each moved by its own button. */
export function PiecesScene() {
  const [open, setOpen] = useState(false)
  const [day, setDay] = useState(0)
  const next = useRef(3)
  const [stops, setStops] = useState([1, 2])
  return (
    <Scene
      controls={
        <>
          <Button size="sm" variant="outline" aria-expanded={open} aria-controls="motion-fold" onClick={() => setOpen(!open)}>
            Unfold
          </Button>
          <Button size="sm" variant="outline" onClick={() => setDay((day + 1) % DAYS.length)}>
            Next view
          </Button>
          <Button size="sm" variant="outline" disabled={stops.length > 4} onClick={() => setStops([...stops, next.current++])}>
            Add a stop
          </Button>
          <Button size="sm" variant="outline" disabled={stops.length === 0} onClick={() => setStops(stops.slice(1))}>
            Take the first off
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-sm">
        <Fold id="motion-fold" open={open}>
          <p className="pb-1 text-muted-foreground">What was folded away, the rest making it room.</p>
        </Fold>
        <Views value={DAYS[day]} order={DAYS}>
          <p className="font-medium">{DAYS[day]}</p>
          <p className="text-muted-foreground">{['182 orders', '164 orders, and nine returns, most of them chairs whose colour was not the one of the photograph', '201 orders'][day]}</p>
        </Views>
        <ItemList aria-label="Stops" className="space-y-2">
          {stops.map((stop) => (
            <li key={stop} className="rounded-lg border border-border px-3 py-2">
              Stop {stop}
            </li>
          ))}
        </ItemList>
      </div>
    </Scene>
  )
}
