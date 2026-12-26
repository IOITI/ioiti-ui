// When a row is of (an order, a trade, an incident), for the charts beside it in a ChartGroup: pointing at a row reads its
// moment in them, and a moment read in one lights its rows. A row says it in an attribute of its own and knows no more: the
// group hears the pointer and the focus for all its rows, and lights them by another attribute, which motion.css draws,
// written on the page as it stands. A table of five hundred rows is not drawn again at each moment read.
import type { ChartSpan, ReadStore } from './chart-group.js'

type Moment = number | string | Date

/** When a row is of: a moment (milliseconds, a `Date` or an ISO string), or how long it lasted (`to: null`, it still does). */
export type RowMoment = Moment | { from: Moment; to: Moment | null }

/** On the group's element. */
export const GROUP_ATTRIBUTE = 'data-chart-group'

const timeOf = (moment: Moment) => (typeof moment === 'number' ? moment : new Date(moment).getTime())

/** What a row says of when it is, in its `data-moment`: nothing where it is no time. */
export function momentText(moment: RowMoment | null | undefined): string | undefined {
  if (moment === null || moment === undefined) return undefined
  const { from, to } = typeof moment === 'object' && 'from' in moment ? moment : { from: moment, to: moment }
  const [first, last] = [timeOf(from), to === null ? Infinity : timeOf(to)]
  if (!(last >= first)) return undefined
  return last === first ? String(first) : `${first} ${last}`
}

/** When a row is of, as it says it. */
export function momentOf(row: Element): ChartSpan {
  const [from, to = from] = (row.getAttribute('data-moment') ?? '').split(' ').map(Number)
  return { from, to }
}

/** Whether what a row is of has something of the stretch read: its end is the next one's. A moment read is one alone. */
const isOf = (row: ChartSpan, read: ChartSpan) => (row.from <= read.from ? row.to >= read.from : row.from < read.to)

/** Has the rows of *box*, a group's element, read with its charts. Returns what ends it. */
export function readWithRows(box: HTMLElement, store: ReadStore): () => void {
  /** The row whose moment is read, the pointer or the focus on it: none once a chart reads another, or lets go. */
  let on: Element | null = null
  let touched = false
  const own = (row: Element) => row.closest(`[${GROUP_ATTRIBUTE}]`) === box
  const rowOf = (target: EventTarget | null) => {
    const row = target instanceof Element ? target.closest('[data-moment]') : null
    return row && own(row) ? row : null
  }
  const read = (row: Element | null) => {
    if (row === on) return
    on = row
    store.set(row ? momentOf(row).from : null)
  }

  const light = () => {
    const during = store.during()
    for (const row of box.querySelectorAll('[data-moment]')) {
      const lit = during !== null && isOf(momentOf(row), during) && own(row)
      if (lit !== row.hasAttribute('data-lit')) row.toggleAttribute('data-lit', lit)
    }
  }
  // While a moment is read, a row may come (another page of the table, a new order), or be another's.
  const isRow = (node: Node) => node instanceof Element && (node.hasAttribute('data-moment') || node.querySelector('[data-moment]') !== null)
  const rows =
    typeof MutationObserver === 'undefined'
      ? null
      : new MutationObserver((changes) => {
          if (changes.some((change) => change.type === 'attributes' || [...change.addedNodes].some(isRow))) light()
        })
  const told = () => {
    if (on && store.read() !== momentOf(on).from) on = null
    light()
    if (store.read() === null) rows?.disconnect()
    else rows?.observe(box, { childList: true, subtree: true, attributeFilter: ['data-moment'] })
  }

  // A finger that scrolls the page goes over rows: it reads the one it taps, until it taps out of the group, as in a chart.
  const over = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') read(rowOf(event.target))
  }
  const out = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') read(null)
  }
  const down = (event: PointerEvent) => {
    touched = event.pointerType === 'touch'
    if (event.target instanceof Node && !box.contains(event.target)) read(null)
  }
  const tapped = (event: MouseEvent) => {
    const row = touched ? rowOf(event.target) : null
    if (row) read(row)
  }
  // By the keys: a press gives the focus too, under a pointer that already reads the row.
  const focused = ({ target }: FocusEvent) => {
    if (target instanceof Element && target.matches(':focus-visible')) read(rowOf(target))
  }
  const left = ({ target, relatedTarget }: FocusEvent) => {
    if (on && rowOf(target) === on && !rowOf(relatedTarget) && !on.matches(':hover')) read(null)
  }

  const unsubscribe = store.subscribe(told)
  const heard = new AbortController()
  const { signal } = heard
  box.addEventListener('pointerover', over, { signal })
  box.addEventListener('pointerleave', out, { signal })
  box.addEventListener('click', tapped, { signal })
  box.addEventListener('focusin', focused, { signal })
  box.addEventListener('focusout', left, { signal })
  document.addEventListener('pointerdown', down, { signal })
  return () => {
    unsubscribe()
    rows?.disconnect()
    heard.abort()
  }
}
