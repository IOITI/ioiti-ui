// A frame whose content becomes something else (a skeleton its rows, rows the words for none) and which glides from the one's
// height to the other's. Internal.
import { Component } from 'react'
import type { RefObject } from 'react'

import { glideSize, sizeOf } from '../lib/gliding-size.js'

export interface GlidesProps {
  /** The frame, which cuts what it holds meanwhile (`GLIDES`); none, and nothing moves. */
  box: RefObject<HTMLElement | null> | null
  /** What it holds, by a name of its own: another name, and it glides. */
  of: string
}

/** Draws nothing. A class, as its frame's height is read at the last moment before what it holds is another thing. */
export class Glides extends Component<GlidesProps, object, number | null> {
  getSnapshotBeforeUpdate(before: GlidesProps): number | null {
    const box = this.props.box?.current
    return box && before.of !== this.props.of ? sizeOf(box, 'height') : null
  }

  componentDidUpdate(_before: GlidesProps, _state: object, height: number | null) {
    const box = this.props.box?.current
    if (box && height !== null) glideSize(box, 'height', height)
  }

  render() {
    return null
  }
}
