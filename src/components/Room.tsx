// A list whose items come and go at the reader's hand, or as work goes on: the chips of a field, files, the steps of an
// agent. Internal: a component of the package draws its items in it rather than moving them by itself. A list that polls,
// whose news are marked, is live-rows.tsx's.
import { Component, useRef } from 'react'
import type { HTMLAttributes, ReactNode, Ref, RefObject } from 'react'

import { useGlidingHeight } from '../lib/gliding-height.js'
import { useForwardedRef } from '../lib/refs.js'
import { makeRoom, spotsIn } from '../lib/room.js'
import type { Spot } from '../lib/room.js'
import { cn } from '../lib/utils.js'

interface ItemsProps {
  frame: RefObject<HTMLElement | null>
  list: RefObject<HTMLElement | null>
  children: ReactNode
}

// A class for getSnapshotBeforeUpdate alone, as LiveRows': where the items stand is read at the last moment they do.
class Items extends Component<ItemsProps, object, Map<HTMLElement, Spot> | null> {
  getSnapshotBeforeUpdate(before: ItemsProps) {
    const { frame, list, children } = this.props
    return children !== before.children && frame.current && list.current ? spotsIn(frame.current, list.current) : null
  }

  componentDidUpdate(_before: ItemsProps, _state: object, spots: Map<HTMLElement, Spot> | null) {
    const { frame, list } = this.props
    if (spots && frame.current && list.current) makeRoom(frame.current, list.current, spots)
  }

  render() {
    return this.props.children
  }
}

export interface RoomProps extends HTMLAttributes<HTMLElement> {
  /** The element the list is. */
  as?: 'div' | 'ul' | 'ol'
  /** Classes of the frame around the list, which glides to its height. The list's own go to `className`. */
  frameClassName?: string
  /** The list itself. */
  ref?: Ref<HTMLElement>
  /** Its items, one element each, told by their key: never by their place. */
  children: ReactNode
}

/**
 * A list that makes room: an item that comes fades in as the others give it its place, one that goes fades where it was as
 * they close up, and the list glides to its new height. The list is as it is now from the first moment.
 */
export function Room({ as: List = 'div', frameClassName, ref, children, ...list }: RoomProps) {
  const frame = useRef<HTMLDivElement>(null)
  const [held, setHeld] = useForwardedRef<HTMLElement>(ref)
  useGlidingHeight(frame, held)
  return (
    <div ref={frame} className={cn('relative data-gliding:overflow-y-clip', frameClassName)}>
      <List {...list} ref={setHeld as Ref<never>}>
        <Items frame={frame} list={held}>
          {children}
        </Items>
      </List>
    </div>
  )
}
