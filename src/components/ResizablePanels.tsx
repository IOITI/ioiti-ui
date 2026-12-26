import { Children, isValidElement, useId, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactElement, ReactNode } from 'react'

import { useScrollRegion } from '../lib/scroll-region.js'
import { cn } from '../lib/utils.js'
import { useMessages } from './locale-context.js'

/** The props of `ResizablePanel`. */
export interface ResizablePanelProps {
  /** Its share of the room at first, in percent: the shares of all the panels make 100. */
  defaultSize: number
  /** The least share it keeps, in percent (unless collapsed). */
  minSize?: number
  maxSize?: number
  /** Enter on a handle beside it folds it away, and back. */
  collapsible?: boolean
  /**
   * Its name, for the handle that resizes it ("the editor": "Resize the editor"), and for its frame where it scrolls
   * ("Panel" in the provider's language otherwise).
   */
  label?: string
  className?: string
  children?: ReactNode
}

/** A panel of `ResizablePanels`: its content scrolls inside it. */
export function ResizablePanel(props: ResizablePanelProps): ReactElement | null {
  // Drawn by ResizablePanels, which gives it its size.
  void props
  return null
}

/** The props of `ResizableHandle`. */
export interface ResizableHandleProps {
  /**
   * What it resizes, for a screen reader: "Resize the editor". By default, in the provider's language, "Resize" and the
   * panel before it's `label` ("the editor"), or "Resize" alone.
   */
  label?: string
}

/** The handle between two panels: dragged, or moved with the arrow keys once it has the focus. */
export function ResizableHandle(props: ResizableHandleProps): ReactElement | null {
  void props
  return null
}

/** The props of `ResizablePanels`. */
export interface ResizablePanelsProps {
  /** Side by side (`horizontal`) or one over the other (`vertical`). */
  direction?: 'horizontal' | 'vertical'
  /** Every panel's share, in percent, once a handle has moved them. */
  onSizesChange?: (sizes: number[]) => void
  /** Under this width (in pixels), the panels go one under the other and the handles go. */
  stackBelow?: number
  className?: string
  /** ResizablePanel, ResizableHandle, ResizablePanel… */
  children: ReactNode
}

const STEP = 2
const BIG_STEP = 10

const round = (value: number) => Math.round(value * 100) / 100

/**
 * Panels side by side, or one over the other, each sized by the handle between them: dragged, or with the
 * arrow keys once it has the focus (Shift for more, Home and End to the ends, Enter to fold a panel away,
 * a double click back to the first sizes). A separator with its value to a screen reader. As Elastic UI's
 * resizable container does.
 */
export function ResizablePanels({ direction = 'horizontal', onSizesChange, stackBelow, className, children }: ResizablePanelsProps) {
  const words = useMessages().layout
  const items = Children.toArray(children).filter(isValidElement)
  const panels = items.filter((item): item is ReactElement<ResizablePanelProps> => item.type === ResizablePanel)
  const defaults = panels.map((panel) => panel.props.defaultSize)
  const [sizes, setSizes] = useState(defaults)
  const [folded, setFolded] = useState<Record<number, number>>({})
  const id = useId()
  const box = useRef<HTMLDivElement>(null)
  const drag = useRef<{ index: number; start: number; sizes: number[]; room: number } | null>(null)
  const [dragged, setDragged] = useState(false)
  const horizontal = direction === 'horizontal'

  // Narrower than `stackBelow`: one under the other.
  const [stacked, setStacked] = useState(false)
  useLayoutEffect(() => {
    const element = box.current
    if (!element || stackBelow === undefined) return
    const measure = () => setStacked(element.clientWidth > 0 && element.clientWidth < stackBelow)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [stackBelow])

  const bounds = (index: number) => ({
    min: panels[index]?.props.minSize ?? 5,
    max: panels[index]?.props.maxSize ?? 95,
  })

  /** Moves the edge after panel `index` so that it takes `size`, the panel after it the rest of their two. */
  const resize = (index: number, size: number, from = sizes, commit = true) => {
    const pair = from[index] + from[index + 1]
    const first = bounds(index)
    const second = bounds(index + 1)
    const low = Math.max(first.min, pair - second.max)
    const high = Math.min(first.max, pair - second.min)
    const next = Math.min(Math.max(size, low), high)
    const updated = from.map((each, at) => (at === index ? round(next) : at === index + 1 ? round(pair - next) : each))
    setSizes(updated)
    setFolded({})
    if (commit) onSizesChange?.(updated)
    return updated
  }

  /** Folds away the collapsible panel beside the edge after `index`, or unfolds it. */
  const fold = (index: number) => {
    const target = panels[index]?.props.collapsible ? index : panels[index + 1]?.props.collapsible ? index + 1 : null
    if (target === null) return
    const other = target === index ? index + 1 : index
    const before = folded[target]
    const updated =
      before !== undefined
        ? sizes.map((each, at) => (at === target ? before : at === other ? round(each - before) : each))
        : sizes.map((each, at) => (at === target ? 0 : at === other ? round(each + sizes[target]) : each))
    setSizes(updated)
    setFolded(before !== undefined ? {} : { [target]: sizes[target] })
    onSizesChange?.(updated)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>, index: number) => {
    const by = event.shiftKey ? BIG_STEP : STEP
    const grow = horizontal ? 'ArrowRight' : 'ArrowDown'
    const shrink = horizontal ? 'ArrowLeft' : 'ArrowUp'
    if (event.key === grow) resize(index, sizes[index] + by)
    else if (event.key === shrink) resize(index, sizes[index] - by)
    else if (event.key === 'Home') resize(index, 0)
    else if (event.key === 'End') resize(index, 100)
    else if (event.key === 'Enter') fold(index)
    else return
    event.preventDefault()
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>, index: number) => {
    const element = box.current
    if (!element || event.button !== 0) return
    event.preventDefault()
    // The room the panels share: the box, less its handles.
    const handles = Array.from(element.querySelectorAll<HTMLElement>(':scope > [role="separator"]'))
    const taken = handles.reduce((sum, handle) => sum + (horizontal ? handle.offsetWidth : handle.offsetHeight), 0)
    const room = Math.max((horizontal ? element.clientWidth : element.clientHeight) - taken, 1)
    setDragged(true)
    drag.current = { index, start: horizontal ? event.clientX : event.clientY, sizes, room }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const moving = drag.current
    if (!moving) return
    const moved = ((horizontal ? event.clientX : event.clientY) - moving.start) / moving.room * 100
    resize(moving.index, moving.sizes[moving.index] + moved, moving.sizes, false)
  }
  const onPointerUp = () => {
    if (!drag.current) return
    drag.current = null
    setDragged(false)
    onSizesChange?.(sizes)
  }

  // The place of each panel and handle among its kind.
  const nth = (at: number) => items.slice(0, at).filter((each) => each.type === items[at].type).length
  return (
    <div ref={box} className={cn('flex min-h-0 min-w-0', horizontal && !stacked ? 'flex-row' : 'flex-col', className)}>
      {items.map((item, at) => {
        if (item.type === ResizablePanel) {
          const index = nth(at)
          const panel = item.props as ResizablePanelProps
          return (
            <Pane
              key={item.key ?? `panel-${index}`}
              id={`${id}-${index}`}
              label={panel.label}
              // Sent to a size, by a key or a double click, it goes there, seen until it is folded; dragged, it is under the hand.
              className={cn(!dragged && 'motion-safe:transition-[flex-grow,visibility] motion-safe:duration-200 ease-soft', folded[index] !== undefined && 'invisible', panel.className)}
              style={stacked ? undefined : { flex: `${sizes[index]} 1 0px` }}
            >
              {panel.children}
            </Pane>
          )
        }
        if (item.type === ResizableHandle) {
          const index = nth(at)
          if (stacked) return null
          const handle = item.props as ResizableHandleProps
          const { min, max } = bounds(index)
          return (
            <div
              key={item.key ?? `handle-${index}`}
              role="separator"
              tabIndex={0}
              aria-label={handle.label ?? (panels[index]?.props.label ? words.resizePanel(panels[index].props.label) : words.resize)}
              aria-controls={`${id}-${index}`}
              aria-orientation={horizontal ? 'vertical' : 'horizontal'}
              aria-valuenow={Math.round(sizes[index])}
              aria-valuemin={min}
              aria-valuemax={max}
              onKeyDown={(event) => onKeyDown(event, index)}
              onPointerDown={(event) => onPointerDown(event, index)}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onDoubleClick={() => {
                setSizes(defaults)
                setFolded({})
                onSizesChange?.(defaults)
              }}
              className={cn(
                'group relative flex shrink-0 touch-none select-none items-center justify-center',
                horizontal ? 'w-2 cursor-col-resize' : 'h-2 cursor-row-resize',
              )}
            >
              <span
                aria-hidden
                className={cn(
                  'rounded-full bg-border transition-colors group-hover:bg-border-hover group-active:bg-foreground/40 accent:group-active:bg-brand',
                  horizontal ? 'h-full w-px group-hover:w-0.5' : 'h-px w-full group-hover:h-0.5',
                )}
              />
            </div>
          )
        }
        return item
      })}
    </div>
  )
}

/**
 * A panel's frame, what it holds scrolling in it: while that is more than it shows and holds no control (a page of
 * text, a table of figures), a stop of the keyboard, a region named as the panel is.
 */
function Pane({ id, label, className, style, children }: { id: string; label?: string; className?: string; style?: CSSProperties; children?: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null)
  const unnamed = useMessages().layout.panel
  const region = useScrollRegion(frame, { label: label ?? unnamed })
  return (
    <div ref={frame} id={id} {...region} className={cn('min-h-0 min-w-0 overflow-auto', className)} style={style}>
      {children}
    </div>
  )
}
