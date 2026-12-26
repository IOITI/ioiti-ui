// What a button or a chip holds, once it holds something else: the box around it glides from how wide it was to how wide it
// now is, where it jumped. Internal.
import { Component, createRef } from 'react'
import type { ReactNode } from 'react'

import { glideSize, sizeOf } from '../lib/gliding-size.js'

export interface ReshapeProps {
  /**
   * What is shown, by a name of its own: another name, and the box glides to its new width. Without one (what is shown is
   * the application's own), its width is read each time it is drawn again.
   */
  of?: string
  children: ReactNode
}

/**
 * Reads how wide the box it is in was just before it changes, as no hook can. Not in a table, which the browser lays out
 * whole at each step of a column's width. The box cuts what it holds meanwhile (`RESHAPES`).
 */
export class Reshape extends Component<ReshapeProps, object, number | null> {
  private readonly mark = createRef<HTMLSpanElement>()

  private box() {
    return this.mark.current?.parentElement ?? null
  }

  getSnapshotBeforeUpdate(before: ReshapeProps): number | null {
    const box = this.box()
    return box && (this.props.of === undefined || before.of !== this.props.of) && !box.closest('table') ? sizeOf(box, 'width') : null
  }

  componentDidUpdate(_before: ReshapeProps, _state: object, width: number | null) {
    const box = this.box()
    if (box && width !== null) glideSize(box, 'width', width)
  }

  render() {
    return (
      <>
        {this.props.children}
        <span ref={this.mark} hidden />
      </>
    )
  }
}
