// What leaves as another thing takes its place (an icon the next one, a word another): out of what is laid out at once, so
// that what comes has its room, and kept where it was while it goes. Internal: a child of framer's AnimatePresence.
import { useIsPresent } from 'framer-motion'
import { cloneElement, Component, useInsertionEffect, useRef } from 'react'
import type { ReactElement, ReactNode, Ref, RefObject } from 'react'

import { useForwardedRef } from '../lib/refs.js'

/** What leaves, and where it stood in what it is in. */
interface Stood {
  box: HTMLElement
  left: number
  top: number
  width: number
  height: number
}

interface StandsProps {
  box: RefObject<HTMLElement | null>
  here: boolean
  stood: RefObject<Stood | null>
  children: ReactNode
}

/** A class for getSnapshotBeforeUpdate alone, as Room's: where it stands is read at the last moment it does. */
class Stands extends Component<StandsProps> {
  getSnapshotBeforeUpdate(before: StandsProps) {
    const { here, stood } = this.props
    const box = this.props.box.current
    if (box && before.here && !here) {
      // To a fraction of a pixel, which offsetWidth rounds: words that are a hair too wide would go to the next line.
      const { width, height } = getComputedStyle(box)
      stood.current = { box, left: box.offsetLeft, top: box.offsetTop, width: Number.parseFloat(width), height: Number.parseFloat(height) }
    }
    return null
  }

  // React asks for it beside the other.
  componentDidUpdate() {}

  render() {
    return this.props.children
  }
}

export interface LeavesInPlaceProps {
  /** What leaves: one element, its entrance and its exit its own. */
  children: ReactElement<{ ref?: Ref<HTMLElement> }>
}

/**
 * Its child, once another takes its place, is where it was and as large, over what is laid out without it. As framer's
 * `popLayout`, written on the element itself: framer adds a style sheet to the page for each, takes it away after, and at
 * both Safari styles the whole page again (300 ms on a page of 23,000 elements).
 */
export function LeavesInPlace({ children }: LeavesInPlaceProps) {
  const here = useIsPresent()
  const [box, ref] = useForwardedRef<HTMLElement>(children.props.ref)
  const stood = useRef<Stood | null>(null)
  // Before any layout effect: what measures the place left (a box that glides to its new width) reads it without this one.
  useInsertionEffect(() => {
    if (here || !stood.current?.width || !stood.current.height) return
    const { box, left, top, width, height } = stood.current
    const placed = { position: 'absolute', left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px`, margin: '0' }
    Object.assign(box.style, placed)
    // Asked back before it was gone, it is laid out again.
    return () => {
      for (const each of Object.keys(placed)) box.style.removeProperty(each)
    }
  }, [here])
  return (
    <Stands box={box} here={here} stood={stood}>
      {cloneElement(children, { ref })}
    </Stands>
  )
}
