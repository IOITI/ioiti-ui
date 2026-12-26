// A list whose items come and go at the reader's hand, or as work goes on: the chips of a field, files, the steps of an
// agent. Internal: a component of the package draws its items in it rather than moving them by itself. A list that polls,
// whose news are marked, is live-rows.tsx's.
import { Component } from 'react'
import type { HTMLAttributes, ReactNode, Ref, RefObject } from 'react'

import { useForwardedRef } from '../lib/refs.js'
import { makeRoom, standing } from '../lib/room.js'
import type { Before } from '../lib/room.js'
import { cn } from '../lib/utils.js'

export interface RoomItemsProps {
  /** The element they are in, a positioned one (`relative`), cut at its edge as it glides (`data-gliding:overflow-y-clip`). */
  list: RefObject<HTMLElement | null>
  /** The items, one element each, told by their key: never by their place. */
  children: ReactNode
}

/**
 * The items of a list that is another component's element: the chips in a field. A class for getSnapshotBeforeUpdate alone,
 * as LiveRows': where the items stand is read at the last moment they do.
 */
export class RoomItems extends Component<RoomItemsProps, object, Before | null> {
  getSnapshotBeforeUpdate(before: RoomItemsProps) {
    const { list, children } = this.props
    return children !== before.children && list.current ? standing(list.current) : null
  }

  componentDidUpdate(_before: RoomItemsProps, _state: object, stood: Before | null) {
    if (stood && this.props.list.current) makeRoom(this.props.list.current, stood)
  }

  render() {
    return this.props.children
  }
}

export interface RoomProps extends HTMLAttributes<HTMLElement> {
  /** The element the list is. */
  as?: 'div' | 'ul' | 'ol' | 'dl'
  ref?: Ref<HTMLElement>
  /** Its items, one element each, told by their key: never by their place. */
  children: ReactNode
}

/**
 * A list that makes room: an item that comes fades in as the others give it its place, one that goes fades where it was as
 * they close up, and the list glides to its new height. The list is as it is now from the first moment.
 */
export function Room({ as: List = 'div', className, ref, children, ...rest }: RoomProps) {
  const [list, setList] = useForwardedRef<HTMLElement>(ref)
  return (
    <List {...rest} ref={setList as Ref<never>} className={cn('relative data-gliding:overflow-y-clip', className)}>
      <RoomItems list={list}>{children}</RoomItems>
    </List>
  )
}
