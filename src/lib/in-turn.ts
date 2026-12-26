// Blocks that come one after the other, as they are read: a page's as one arrives, a result's as the work that made it
// ends. Each fades in from a few pixels away, by an animation of the browser's of which nothing is left at its end.
import { isMotionReduced } from './motion.js'
import { timing } from './motion-timing.js'
import { motionTransitions } from './motion-tokens.js'

const ARRIVES = timing(motionTransitions.easeSoft)

/** How long after the block before it each one starts, in milliseconds. */
export const STEP = 40
/** The last one that waits its turn: those after it come with it. */
export const LAST = 4
/** The most blocks that move: a page of cards, a long form have no more of them in sight. */
const MOST = 16

/** Where they come from, in pixels from their place, and how long after now the first one starts, in milliseconds. */
export interface InTurn {
  x?: number
  y?: number
  delay?: number
}

/** Whether a block only holds others: nothing of its own is drawn, not even an edge. */
function holdsOnly({ backgroundColor, backgroundImage, borderTopWidth, boxShadow }: CSSStyleDeclaration): boolean {
  const clear = backgroundColor === '' || backgroundColor === 'transparent' || /^rgba\(.*, 0\)$/.test(backgroundColor)
  return clear && ['', 'none'].includes(backgroundImage) && ['', '0px', 'medium'].includes(borderTopWidth) && ['', 'none'].includes(boxShadow)
}

/**
 * The blocks of a page or of a part of it, in its order: what it holds, through what lays nothing out (`display: contents`,
 * a QueryState's box) and through the one box a page puts around everything.
 */
export function blocksOf(part: Element): HTMLElement[] {
  const blocks: HTMLElement[] = []
  for (const child of part.children) {
    if (!(child instanceof HTMLElement)) continue
    const { display, position } = getComputedStyle(child)
    if (display === 'contents') blocks.push(...blocksOf(child))
    else if (display !== 'none' && position !== 'absolute' && position !== 'fixed') blocks.push(child)
  }
  const [only] = blocks
  return blocks.length === 1 && only.childElementCount > 1 && holdsOnly(getComputedStyle(only)) ? blocksOf(only) : blocks
}

/** The blocks of *part* come one after the other. Where motion is reduced they fade in together, in their place. */
export function comeInTurn(part: Element, { x = 0, y = 0, delay = 0 }: InTurn = {}): void {
  if (typeof part.animate !== 'function') return
  const still = isMotionReduced()
  blocksOf(part)
    .slice(0, MOST)
    .forEach((block, index) => {
      const from = still || (x === 0 && y === 0) ? { opacity: 0 } : { opacity: 0, translate: `${x}px ${y}px` }
      const to = 'translate' in from ? { opacity: 1, translate: '0px 0px' } : { opacity: 1 }
      block.animate([from, to], { ...ARRIVES, delay: delay + (still ? 0 : Math.min(index, LAST) * STEP), fill: 'backwards' })
    })
}
