import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { motionTransitions } from '../lib/motion-tokens.js'
import { timing } from '../lib/motion-timing.js'
import { fr } from '../locales/fr.js'
import { IoitiProvider } from './IoitiProvider.js'
import { AnimatedNumber } from './ui/animated-number.js'

const SETTLED = timing(motionTransitions.easeSoft).duration

/** The figure's places as they are drawn: a character, or the one that goes and the one that comes ("9→0"). */
const places = () =>
  [...document.querySelector('[aria-hidden="true"]')!.children].map((place) => {
    const [now, was] = [...place.children]
    if (!now) return place.textContent
    // A place that closes holds what goes alone, in its flow; one that opens, what comes.
    if (!was) return leaves(now) ? `${now.textContent}→` : `→${now.textContent}`
    return `${was.textContent}→${now.textContent}`
  })
/** Drawn first where it was (at rest), as it is about to go. */
const leaves = (digit: Element) => !(digit as HTMLElement).style.transform.includes('100%')
/** Where the first digit to come is drawn first: a line under its place, or over it. */
const from = () => /translateY\((-?100%)\)/.exec(document.querySelector('[aria-hidden="true"]')!.innerHTML)?.[1]

/** One of framer-motion's frames, which keep real time and read the faked clock (as in ToastProvider.test.tsx). */
const realTimeout = globalThis.setTimeout
const nextFrame = () => act(() => new Promise<void>((resolve) => realTimeout(resolve, 50)))

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
})

afterEach(() => {
  vi.useRealTimers()
})

describe('a figure that changes', () => {
  it('moves the digits that changed alone, from below as it rises, from above as it falls', () => {
    const { rerender } = render(<AnimatedNumber value={1284} />)
    expect(places()).toEqual(['1', ',', '2', '8', '4'])

    rerender(<AnimatedNumber value={1285} />)
    expect(places()).toEqual(['1', ',', '2', '8', '4→5'])
    expect(from()).toBe('100%')

    act(() => vi.advanceTimersByTime(SETTLED))
    rerender(<AnimatedNumber value={1279} />)
    expect(places()).toEqual(['1', ',', '2', '8→7', '5→9'])
    expect(from()).toBe('-100%')
  })

  it('goes on as its value changes by less than it writes: a stream of them cuts no change short', () => {
    const { rerender } = render(<AnimatedNumber value={1.01} decimals={2} />)
    rerender(<AnimatedNumber value={1.02} decimals={2} />)
    expect(places()).toEqual(['1', '.', '0', '1→2'])
    rerender(<AnimatedNumber value={1.021} decimals={2} />)
    rerender(<AnimatedNumber value={1.019} decimals={2} />)
    expect(places()).toEqual(['1', '.', '0', '1→2'])
    // Nor does it wait any longer for the next: it falls from the value it has, not from the one it wrote.
    act(() => vi.advanceTimersByTime(SETTLED))
    rerender(<AnimatedNumber value={1.014} decimals={2} />)
    expect(places()).toEqual(['1', '.', '0', '2→1'])
    expect(from()).toBe('-100%')
  })

  it('goes on the same way past a ten: 19 rises to 20', () => {
    const { rerender } = render(<AnimatedNumber value={19} />)
    rerender(<AnimatedNumber value={20} />)
    expect(places()).toEqual(['1→2', '9→0'])
    expect(document.querySelector('[aria-hidden="true"]')!.innerHTML).not.toContain('translateY(-100%)')
  })

  it('counts its places from the last: what it gains opens before them, what it loses closes', () => {
    const { rerender } = render(<AnimatedNumber value={999.9} decimals={2} />)
    rerender(<AnimatedNumber value={1000.3} decimals={2} />)
    expect(places()).toEqual(['→1', '→,', '9→0', '9→0', '9→0', '.', '9→3', '0'])
    expect((document.querySelector('[aria-hidden="true"]')!.children[0] as HTMLElement).style.width).toBe('0px')

    act(() => vi.advanceTimersByTime(SETTLED))
    rerender(<AnimatedNumber value={999.9} decimals={2} />)
    expect(places()).toEqual(['1→', ',→', '0→9', '0→9', '0→9', '.', '3→9', '0'])
  })

  it('is at rest once it has, each place its character alone', async () => {
    const { rerender } = render(<AnimatedNumber value={10} />)
    rerender(<AnimatedNumber value={9} />)
    expect(places()).toEqual(['1→', '0→9'])
    await nextFrame()
    act(() => vi.advanceTimersByTime(SETTLED))
    await nextFrame()
    expect(places()).toEqual(['9'])
  })

  it('is shown at once where it changes again before it has settled: it never runs behind its value', () => {
    const { rerender } = render(<AnimatedNumber value={10} />)
    rerender(<AnimatedNumber value={11} />)
    act(() => vi.advanceTimersByTime(SETTLED - 1))
    rerender(<AnimatedNumber value={12} />)
    expect(places()).toEqual(['1', '2'])
    // Each change waits for as long again.
    act(() => vi.advanceTimersByTime(SETTLED - 1))
    rerender(<AnimatedNumber value={13} />)
    expect(places()).toEqual(['1', '3'])

    act(() => vi.advanceTimersByTime(SETTLED))
    rerender(<AnimatedNumber value={14} />)
    expect(places()).toEqual(['1', '3→4'])
  })
})

describe('a figure as the application writes it', () => {
  it('keeps its sign, its currency and its unit apart from its digits', () => {
    const { rerender } = render(<AnimatedNumber value={-0.1} text="−€0.10" />)
    expect(places()).toEqual(['−€', '0', '.', '1', '0'])
    rerender(<AnimatedNumber value={0.2} text="+€0.20" />)
    expect(places()).toEqual(['+€', '0', '.', '1→2', '0'])
  })

  it('is written with its unit after it, its digits in threes, as French writes an amount', () => {
    render(
      <IoitiProvider locale="fr-FR" messages={fr}>
        <AnimatedNumber value={1234.5} decimals={2} suffix={'\u00a0€'} />
      </IoitiProvider>,
    )
    expect(places()).toEqual(['1', '\u202f', '2', '3', '4', ',', '5', '0', '\u00a0€'])
  })

  it('moves nothing where its value did not: another currency, another language', () => {
    const { rerender } = render(<AnimatedNumber value={12} text="€12.00" />)
    rerender(<AnimatedNumber value={12} text="$13.10" />)
    expect(places()).toEqual(['$', '1', '3', '.', '1', '0'])
  })

  it('goes to and from what is no figure at once', () => {
    const { rerender } = render(<AnimatedNumber value={Number.NaN} text="—" />)
    expect(places()).toEqual(['—'])
    rerender(<AnimatedNumber value={12} text="12" />)
    expect(places()).toEqual(['1', '2'])
    rerender(<AnimatedNumber value={Number.NaN} text="—" />)
    expect(places()).toEqual(['—'])
    expect(screen.getByText('—', { selector: '.sr-only' })).toBeInTheDocument()
  })
})
