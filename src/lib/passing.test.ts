import { describe, expect, it, vi } from 'vitest'

import { passing } from './passing.js'

const layer = () => ({ box: () => null, close: vi.fn() })

describe('hints, as what they stand beside goes elsewhere', () => {
  it('closes the one open, and calls off the one waiting for its time', () => {
    const hints = passing()
    const [open, waiting] = [layer(), layer()]
    hints.open(open, undefined)
    hints.awaited(waiting)

    hints.leave()

    expect(open.close).toHaveBeenCalledTimes(1)
    expect(waiting.close).toHaveBeenCalledTimes(1)
    // What comes next is beside something else: it waits for its time.
    expect(hints.warm()).toBe(false)
  })

  it('leaves alone one that has closed, or is no more', () => {
    const hints = passing()
    const [closed, gone] = [layer(), layer()]
    hints.open(closed, undefined)
    hints.closed(closed)
    hints.awaited(gone)
    hints.forget(gone)

    hints.leave()

    expect(closed.close).not.toHaveBeenCalled()
    expect(gone.close).not.toHaveBeenCalled()
  })
})
