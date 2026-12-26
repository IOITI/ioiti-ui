import { act, render } from '@testing-library/react'
import { useRef } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { fakeAnimations } from '../test/animations.js'
import { useGlidingHeight } from './gliding-height.js'

const asked = fakeAnimations(null)

/** What a browser tells of what a box holds, told by hand: jsdom, which lays nothing out, has no ResizeObserver. */
let told: ((entries: { contentRect: { width: number } }[]) => void) | undefined
const stopped = vi.fn()

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(tell: typeof told) {
        told = tell
      }
      observe() {
        told?.([{ contentRect: { width: 300 } }])
      }
      disconnect = stopped
    },
  )
})
afterEach(() => {
  vi.unstubAllGlobals()
  stopped.mockClear()
})

/** A box as tall as told, holding a view. */
function Box({ of, height, on }: { of: string; height: number; on?: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const held = useRef<HTMLDivElement>(null)
  useGlidingHeight(box, held, { of, on })
  return (
    <div ref={box} data-testid="box" style={{ height }}>
      <div ref={held} data-testid="held" style={{ height }} />
    </div>
  )
}

/** What it holds changes size by itself, its width too when given. */
function changes(box: HTMLElement, height: number, width = 300) {
  box.style.height = `${height}px`
  ;(box.firstElementChild as HTMLElement).style.height = `${height}px`
  act(() => told?.([{ contentRect: { width } }]))
}
const frame = () => act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())))
/** Long enough for a change to be another one, not the same motion. */
const rest = async () => {
  await frame()
  await frame()
  await frame()
}
const heights = () => asked.map(({ frames }) => frames.map((each) => each.height))

describe('a box that glides to its height', () => {
  it('glides from one view’s to the next’s, and not to its first', async () => {
    const { rerender } = render(<Box of="summary" height={80} />)
    await rest()
    expect(asked).toEqual([])
    rerender(<Box of="lines" height={200} />)
    await rest()
    expect(heights()).toEqual([['80px', '200px']])
  })

  it('glides as what it holds changes: a part that comes, an answer', async () => {
    const { getByTestId } = render(<Box of="summary" height={80} />)
    await rest()
    changes(getByTestId('box'), 140)
    await rest()
    expect(heights()).toEqual([['80px', '140px']])
    asked[0].end()
    changes(getByTestId('box'), 60)
    await rest()
    expect(heights()[1]).toEqual(['140px', '60px'])
  })

  it('glides as something is written in it, before the browser says its size, and once', async () => {
    const { getByTestId } = render(<Box of="summary" height={80} />)
    await rest()
    const [box, held] = [getByTestId('box'), getByTestId('held')]
    box.style.height = held.style.height = '140px'
    held.append('One more')
    await act(async () => {})
    expect(heights()).toEqual([['80px', '140px']])
    // The browser then says the size already known.
    changes(box, 140)
    await rest()
    expect(heights()).toHaveLength(1)
  })

  it('follows what moves by itself, as it goes: a part that unfolds in it', async () => {
    const { getByTestId } = render(<Box of="summary" height={80} />)
    await rest()
    for (const height of [90, 110, 124, 130]) {
      changes(getByTestId('box'), height)
      await frame()
    }
    // Its first step was taken for a change, which the next one ends: the box is at each step where what it holds is.
    expect(heights()).toEqual([['80px', '90px']])
    expect(asked[0].cancel).toHaveBeenCalled()
  })

  it('follows a window that is resized', async () => {
    const { getByTestId } = render(<Box of="summary" height={80} />)
    await rest()
    changes(getByTestId('box'), 100, 260)
    await rest()
    expect(asked).toEqual([])
  })

  it('stays still while it is not there, and starts anew once it is', async () => {
    const { rerender } = render(<Box of="summary" height={80} on={false} />)
    rerender(<Box of="lines" height={200} on={false} />)
    rerender(<Box of="lines" height={200} on />)
    await rest()
    expect(asked).toEqual([])
    rerender(<Box of="lines" height={200} on={false} />)
    expect(stopped).toHaveBeenCalled()
  })
})
