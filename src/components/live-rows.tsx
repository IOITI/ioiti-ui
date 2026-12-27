// A list whose rows come and go by themselves, drawn so that the change is seen: a row that comes is marked, those that
// stay glide to their new place, one that leaves fades first. Shared by TableBody, DataTable and LiveList. And a ranking,
// whose rows change places alone (RankedRows: BarList's). Internal.
import { useReducedMotionConfig } from 'framer-motion'
import { cloneElement, Component, useContext, useLayoutEffect, useState } from 'react'
import type { ReactElement, ReactNode, Ref, RefObject } from 'react'

import { devWarn } from '../lib/dev.js'
import { endGlide, GLIDING_ATTRIBUTE, glideSize, sizeOf, viewsAround } from '../lib/gliding-size.js'
import { closedUp, firstRows, glideFrom, LEAVING_MS, nextRows, placesIn } from '../lib/live-rows.js'
import type { LiveGiven, LivePlace, LiveState } from '../lib/live-rows.js'
import { markOnceSeen } from '../lib/mark.js'
import { markLanded } from '../lib/land.js'
import { useForwardedRef } from '../lib/refs.js'
import { focusIn, keepFocus } from '../lib/room.js'
import type { Before } from '../lib/room.js'
import { EarlierContext, FreshnessContext } from './freshness-context.js'
import { LiveRowContext } from './live-context.js'

interface RowsProps extends LiveGiven {
  list: RefObject<HTMLElement | null>
  /** Motion is reduced: no row glides. */
  still: boolean
}

/** What a list is made from, of what it is given. */
const givenOf = ({ children, view, server, asking, busy, among, earlier, at, removal, quiet }: LiveGiven): LiveGiven => ({
  children,
  view,
  server,
  asking,
  busy,
  among,
  earlier,
  at,
  removal,
  quiet,
})

/** What it is given again for: the others say something of these alone. */
const CHANGES = ['children', 'view', 'asking', 'busy', 'earlier', 'at'] as const satisfies readonly (keyof LiveGiven)[]

// A class for getSnapshotBeforeUpdate alone: where the rows stand is read as the change is written, the last moment
// they are where they were. A hook reads the page after, or as it renders, which may be long before.
interface Stood {
  places: Map<Element, number> | null
  focus: Before['focus']
  /** How high what holds them was (`holderOf`), and what puts the views around it back. */
  height?: number
  views?: ReturnType<typeof viewsAround>
}

/** What gets lower as the rows of *list* close up: the frame of a table, whose own height is its rows'; the list itself, of others. */
function holderOf(list: HTMLElement): HTMLElement | null {
  if (list.tagName !== 'TBODY') return list
  const frame = list.parentElement?.parentElement
  return frame?.hasAttribute('data-table-frame') ? frame : null
}

class Rows extends Component<RowsProps, LiveState, Stood | null> {
  state = firstRows(givenOf(this.props))
  /** The rows that fade, by their key, each with what takes it away. */
  private readonly fading = new Map<string, ReturnType<typeof setTimeout>>()

  static getDerivedStateFromProps(given: LiveGiven, state: LiveState): LiveState | null {
    // Its own change (rows gone): it was given nothing new.
    if (CHANGES.every((each) => given[each] === state[each])) return null
    return nextRows(givenOf(given), state)
  }

  getSnapshotBeforeUpdate(_: RowsProps, before: LiveState) {
    const { list, still, removal } = this.props
    if (!list.current || this.state.rows === before.rows) return null
    const places = !still && this.state.moved ? placesIn(list.current) : null
    const holder = places && holderOf(list.current)
    return {
      places,
      // A row the reader removes by its own button gives the focus to the next one's.
      focus: removal ? focusIn(list.current) : null,
      ...(holder ? { height: sizeOf(holder, 'height'), views: viewsAround(holder) } : {}),
    }
  }

  componentDidUpdate(_: RowsProps, before: LiveState, stood: Stood | null) {
    const list = this.props.list.current
    if (stood && list) {
      if (stood.places) glideFrom(list, stood.places)
      this.closeUp(holderOf(list), stood, before.rows)
    }
    if (stood?.focus) keepFocus(stood.focus)
    if (this.state.rows === before.rows) return
    this.takeAway()
    if (this.state.rows.some((row) => row.place.news && row.child.key === null)) devWarn('live-rows-ids')
  }

  // Shown again after an <Activity> hid it, or taken away.
  componentDidMount() {
    this.takeAway()
  }

  componentWillUnmount() {
    for (const timer of this.fading.values()) clearTimeout(timer)
    this.fading.clear()
  }

  /**
   * Fewer rows, what holds them gets lower as they close up: at once, a page read at its foot would go up by as much, then its
   * last rows back down. Another change of them meanwhile goes on from there; one made at once ends it. The same rows, given
   * again, change nothing.
   */
  private closeUp(holder: HTMLElement | null, { places, height, views }: Stood, before: LiveState['rows']) {
    const { rows } = this.state
    if (!holder || (rows.length === before.length && rows.every((row, at) => row.key === before[at].key))) return
    const closes = rows.length < before.length || holder.hasAttribute(GLIDING_ATTRIBUTE)
    if (closes && places && height !== undefined) glideSize(holder, 'height', height, { views })
    else endGlide(holder)
  }

  /** Takes away the rows that have begun to fade, together, once they have. */
  private takeAway() {
    const going = new Set(this.state.rows.filter((row) => row.place.leaving && !this.fading.has(row.key)).map((row) => row.key))
    if (going.size === 0) return
    const timer = setTimeout(() => {
      for (const key of going) this.fading.delete(key)
      this.setState((state) => closedUp(state, going))
    }, LEAVING_MS)
    for (const key of going) this.fading.set(key, timer)
  }

  render() {
    return this.state.rows.map(({ key, child, place }) => (
      <LiveRowContext.Provider key={key} value={place}>
        {child}
      </LiveRowContext.Provider>
    ))
  }
}

/** Rows that come and go by themselves, told of their answer by the QueryState around them, where there is one. */
function MovingRows(props: Omit<RowsProps, 'still' | 'earlier' | 'at'>) {
  const still = useReducedMotionConfig() ?? false
  const earlier = useContext(EarlierContext)
  const at = useContext(FreshnessContext)?.at
  return <Rows {...props} still={still} earlier={earlier} at={at} />
}

interface LiveRowsProps {
  /** The element whose children the rows are: a `<tbody>`, a `<ul>`, the stack of a table's cards. */
  list: RefObject<HTMLElement | null>
  /** Whether they come and go by themselves, with what the reader chose of them where the list knows it; as any rows without. */
  live: boolean | Omit<LiveGiven, 'children' | 'earlier' | 'at'> | undefined
  /** The reader's own removals (`useRemoval`), in a list live or not. */
  removal?: LiveGiven['removal']
  children: ReactNode
}

/** The rows of a list, in the element that holds them. Where motion is reduced, none glides: the fades stay. */
export function LiveRows({ list, live, removal, children }: LiveRowsProps) {
  if (!live && !removal) return children
  return (
    <MovingRows {...(live ? (live === true ? {} : live) : { quiet: true })} {...(removal ? { removal } : {})} list={list}>
      {children}
    </MovingRows>
  )
}

interface RankedProps {
  /** The element whose children the rows are. */
  list: RefObject<HTMLElement | null>
  /** Its rows' keys, in their order. */
  order: readonly string[]
  children: ReactNode
}

// A class for getSnapshotBeforeUpdate, as Rows.
class Ranked extends Component<RankedProps & { still: boolean }, unknown, Map<Element, number> | null> {
  getSnapshotBeforeUpdate({ order: before }: RankedProps) {
    const { list, order, still } = this.props
    if (!list.current || still || order === before) return null
    // Another list, where fewer than half of its rows were there: drawn at once.
    const came = order.filter((key) => !before.includes(key))
    const moved = order.length !== before.length || order.some((key, at) => key !== before[at])
    return moved && came.length * 2 <= order.length ? placesIn(list.current) : null
  }

  componentDidUpdate(_: RankedProps, __: unknown, places: Map<Element, number> | null) {
    if (places && this.props.list.current) glideFrom(this.props.list.current, places)
  }

  render() {
    return this.props.children
  }
}

/**
 * The rows of a ranking, in the element that holds them: as their order changes, each glides to its new place, and one that
 * comes fades in. None is news: what changed is the whole.
 */
export function RankedRows(props: RankedProps) {
  const still = useReducedMotionConfig() ?? false
  return <Ranked {...props} still={still} />
}

interface RowProps {
  ref?: Ref<HTMLElement>
  children?: ReactNode
  inert?: boolean
  'data-leaving'?: ''
}

interface LiveRowProps {
  /** Marked as it comes by itself: not what a row holds under it, a row of its own. */
  marks?: boolean
  children: ReactElement<RowProps>
}

/**
 * A row, around its element: in a live list, marked where it came by itself, and out of reach while it fades. In any
 * other, the element alone.
 */
export function LiveRow({ marks = true, children }: LiveRowProps) {
  const place = useContext(LiveRowContext)
  if (!place) return children
  return (
    <PlacedRow place={place} marks={marks}>
      {children}
    </PlacedRow>
  )
}

function PlacedRow({ place, marks, children }: LiveRowProps & { place: LivePlace }) {
  const [element, setElement] = useForwardedRef(children.props.ref)
  // Known as the row is first drawn: its list calls it news for that change alone, and its mark may wait longer.
  const [news] = useState(place.news && marks)
  useLayoutEffect(() => {
    if (news && element.current) return markOnceSeen(element.current, 'arrived')
  }, [news, element])
  // Undone before it had faded, it is the same row still.
  const back = place.back && marks
  useLayoutEffect(() => {
    if (back && element.current) return markLanded(element.current)
  }, [back, element])
  // A ref callback, which React calls once the row is drawn, not while it draws it.
  // oxlint-disable-next-line react/refs
  return cloneElement(children, {
    ref: setElement,
    ...(place.leaving ? { inert: true, 'data-leaving': '' as const } : {}),
    // What it holds is in no live list: a table in one of its cells is as any other.
    children: <LiveRowContext.Provider value={null}>{children.props.children}</LiveRowContext.Provider>,
  })
}
