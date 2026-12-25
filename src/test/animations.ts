import { afterEach, beforeEach, vi } from 'vitest'
import type { Mock } from 'vitest'

/** An animation asked of the browser: what moves, by which keyframes and how. */
export interface AskedAnimation {
  box: HTMLElement
  frames: Keyframe[]
  options: KeyframeAnimationOptions
  cancel: Mock
  /** It comes to its end, as the browser says it. */
  end: () => void
}

/**
 * A stand-in for the browser's own animations (`element.animate`) in the tests of a file or of a `describe`: jsdom, which
 * draws nothing, has none, and what would move is there at once. What is asked of it is kept, in order. Each ends by itself
 * *after* so many milliseconds, since framer-motion asks it too and waits for its end; `null`, and it ends when told.
 */
export function fakeAnimations(after: number | null = 20): AskedAnimation[] {
  const asked: AskedAnimation[] = []
  beforeEach(() => {
    asked.length = 0
    Element.prototype.animate = function (this: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions) {
      const animation: { cancel: Mock; onfinish: (() => void) | null } = { cancel: vi.fn(), onfinish: null }
      const end = () => animation.onfinish?.()
      asked.push({ box: this, frames, options, cancel: animation.cancel, end })
      if (after !== null) setTimeout(end, after)
      return animation as unknown as Animation
    } as Element['animate']
  })
  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'animate')
  })
  return asked
}
