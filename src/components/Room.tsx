// A list whose items come and go at the reader's hand, or as work goes on: the chips of a field, files, the steps of an
// agent. Internal: a component of the package draws its items in it rather than moving them by itself. A list that polls,
// whose news are marked, is live-rows.tsx's.
import { Component } from 'react'
import type { HTMLAttributes, ReactNode, Ref, RefObject } from 'react'

import { useForwardedRef } from '../lib/refs.js'
import { makeRoom, standing } from '../lib/room.js'
import type { Before } from '../lib/room.js'
import { MAKES_ROOM, RegionContext } from './region-context.js'

export interface RoomItemsProps {
  /** The element they are in. */
  list: RefObject<HTMLElement | null>
  /** Drawn at once: something else moves them. */
  still?: boolean
  /** The items, one element each, told by their key: never by their place. */
  children: ReactNode
}

/**
 * The items of a list that is another component's element: the chips in a field. A class for getSnapshotBeforeUpdate alone,
 * as LiveRows': where the items stand is read at the last moment they do.
 */
export class RoomItems extends Component<RoomItemsProps, object, Before | null> {
  getSnapshotBeforeUpdate(before: RoomItemsProps) {
    const { list, children, still } = this.props
    return children !== before.children && !still && !before.still && list.current ? standing(list.current) : null
  }

  componentDidUpdate(_before: RoomItemsProps, _state: object, stood: Before | null) {
    if (stood && this.props.list.current) makeRoom(this.props.list.current, stood)
  }

  render() {
    return <RegionContext value={MAKES_ROOM}>{this.props.children}</RegionContext>
  }
}

export interface RoomProps extends HTMLAttributes<HTMLElement> {
  /** The element the list is. */
  as?: 'div' | 'ul' | 'ol' | 'dl'
  /** Its element. */
  ref?: Ref<HTMLElement>
  /** Drawn at once: something else moves its items. */
  still?: boolean
  /** Its items, one element each, told by their key: never by their place. */
  children: ReactNode
}

/**
 * A list that makes room: an item that comes fades in as the others give it its place, one that goes fades where it was as
 * they close up, and the list glides to its new height. The list is as it is now from the first moment.
 */
export function Room({ as: List = 'div', className, ref, still, children, ...rest }: RoomProps) {
  const [list, setList] = useForwardedRef<HTMLElement>(ref)
  return (
    <List {...rest} ref={setList as Ref<never>} className={className}>
      <RoomItems list={list} still={still}>{children}</RoomItems>
    </List>
  )
}
