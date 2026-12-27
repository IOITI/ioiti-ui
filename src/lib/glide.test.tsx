import { act, render, waitFor } from '@testing-library/react'
import { Activity, useEffect } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useGlide } from './glide.js'
import type { GlideOptions, Hold } from './glide.js'

/** Points by their names, each at a place. */
type Places = Record<string, number>

const OPTIONS: GlideOptions<Places> = {
  same: (a, b) => JSON.stringify(a) === JSON.stringify(b),
  // One that was not there starts from 0, one that is gone goes back to it.
  between: (from, to) => (progress) =>
    Object.fromEntries(
      [...new Set([...Object.keys(from), ...Object.keys(to)])].map((name) => [name, (from[name] ?? 0) + ((to[name] ?? 0) - (from[name] ?? 0)) * progress]),
    ),
}

/** What a hand holds the drawing by, given out by `Dots`. */
let hold: Hold<Places>

function Dots({ at, kept = Object.keys(at ?? {}), options = OPTIONS }: { at: Places | null; kept?: string[]; options?: GlideOptions<Places> }) {
  const drawn = useGlide(at, options)
  useEffect(() => {
    hold = drawn.hold
  })
  return (
    <svg>
      {at && kept.map((name) => <circle key={name} data-testid={name} {...drawn(name, (places) => ({ cx: places[name], clipPath: places[name] > 50 ? 'url(#far)' : undefined }))} />)}
    </svg>
  )
}

const place = (container: HTMLElement, name = 'a') => Number(container.querySelector(`[data-testid=${name}]`)?.getAttribute('cx'))
/** The next frames of the page. */
const frames = (count = 1) =>
  act(async () => {
    for (let each = 0; each < count; each++) await new Promise((resolve) => requestAnimationFrame(resolve))
  })

afterEach(() => vi.restoreAllMocks())

describe('useGlide', () => {
  it('starts where it was, and ends where React has drawn it', async () => {
    const { container, rerender } = render(<Dots at={{ a: 10 }} />)
    expect(place(container)).toBe(10)
    rerender(<Dots at={{ a: 100 }} />)
    expect(place(container)).toBe(10)
    const seen: number[] = []
    await waitFor(() => {
      seen.push(place(container))
      expect(place(container)).toBe(100)
    }, { interval: 16 })
    expect(seen).toEqual([...seen].sort((a, b) => a - b))
    expect(seen.some((each) => each > 10 && each < 100)).toBe(true)
  })

  it('gives and takes away an attribute as its drawing has one, under the name the page knows', async () => {
    const { container, rerender } = render(<Dots at={{ a: 100 }} />)
    const dot = container.querySelector('circle')!
    expect(dot).toHaveAttribute('clip-path', 'url(#far)')
    rerender(<Dots at={{ a: 10 }} />)
    expect(dot).toHaveAttribute('clip-path', 'url(#far)')
    await waitFor(() => expect(place(container)).toBe(10))
    expect(dot).not.toHaveAttribute('clip-path')
  })

  it('goes on from where it is when it changes on its way', async () => {
    const { container, rerender } = render(<Dots at={{ a: 0 }} />)
    rerender(<Dots at={{ a: 1000 }} />)
    await waitFor(() => expect(place(container)).toBeGreaterThan(0), { interval: 5 })
    const there = place(container)
    rerender(<Dots at={{ a: -500 }} />)
    expect(place(container)).toBe(there)
    await waitFor(() => expect(place(container)).toBe(-500))
  })

  it('stays where it is on its way when it is only drawn again, what is added then in its place too', async () => {
    const { container, rerender } = render(<Dots at={{ a: 0, b: 0 }} kept={['a']} />)
    rerender(<Dots at={{ a: 1000, b: 1000 }} kept={['a']} />)
    await waitFor(() => expect(place(container)).toBeGreaterThan(0), { interval: 5 })
    const there = place(container)
    rerender(<Dots at={{ a: 1000, b: 1000 }} kept={['a', 'b']} />)
    expect([place(container), place(container, 'b')]).toEqual([there, there])
    await waitFor(() => expect([place(container), place(container, 'b')]).toEqual([1000, 1000]))
  })

  it('draws at once what another drawing is not the next of, what is still, and what no one sees', () => {
    const { container, rerender } = render(<Dots at={{ a: 10 }} />)
    rerender(<Dots at={{ a: 20 }} options={{ ...OPTIONS, between: () => null }} />)
    expect(place(container)).toBe(20)
    rerender(<Dots at={{ a: 30 }} options={{ ...OPTIONS, still: true }} />)
    expect(place(container)).toBe(30)
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
    rerender(<Dots at={{ a: 40 }} />)
    expect(place(container)).toBe(40)
  })

  it('stops where it is going as motion is reduced on its way', async () => {
    const { container, rerender } = render(<Dots at={{ a: 0 }} />)
    rerender(<Dots at={{ a: 1000 }} />)
    await frames(2)
    rerender(<Dots at={{ a: 1000 }} options={{ ...OPTIONS, still: true }} />)
    expect(place(container)).toBe(1000)
    await frames(3)
    expect(place(container)).toBe(1000)
  })

  it('stands where it was going once it is shown again, hidden on its way', async () => {
    const hid = (mode: 'visible' | 'hidden', at: number) => (
      <Activity mode={mode}>
        <Dots at={{ a: at }} />
      </Activity>
    )
    const { container, rerender } = render(hid('visible', 0))
    rerender(hid('visible', 1000))
    await frames(2)
    rerender(hid('hidden', 1000))
    await frames(2)
    expect(place(container)).toBeLessThan(1000)
    rerender(hid('visible', 1000))
    expect(place(container)).toBe(1000)
  })

  it('is drawn at once where there was nothing, and moves nothing once it is gone', async () => {
    const { container, rerender, unmount } = render(<Dots at={null} />)
    rerender(<Dots at={{ a: 10 }} />)
    expect(place(container)).toBe(10)
    rerender(<Dots at={{ a: 1000 }} />)
    const dot = container.querySelector('circle')!
    const written = vi.spyOn(dot, 'setAttribute')
    unmount()
    await frames(3)
    expect(written).not.toHaveBeenCalled()
  })
})

describe('a drawing that is held', () => {
  /** A hand that has everything ten further. */
  const further = (places: Places) => Object.fromEntries(Object.entries(places).map(([name, at]) => [name, at + 10]))

  it('is drawn as the hand has it, at rest and on its way, and what React draws meanwhile too', async () => {
    const { container, rerender } = render(<Dots at={{ a: 0 }} />)
    hold(further)
    expect(place(container)).toBe(10)
    rerender(<Dots at={{ a: 0, b: 5 }} />)
    expect([place(container), place(container, 'b')]).toEqual([10, 10])
    await waitFor(() => expect(place(container, 'b')).toBe(15))
    rerender(<Dots at={{ a: 100, b: 5 }} />)
    expect(place(container)).toBe(10)
    await waitFor(() => expect(place(container)).toBe(110))
  })

  it('goes on from there to where React has it once it is let go of, at once where it is there', async () => {
    const { container, rerender } = render(<Dots at={{ a: 0 }} />)
    hold(() => ({ a: 200 }))
    hold(null)
    expect(place(container)).toBe(200)
    await frames(3)
    expect(place(container)).toBeLessThan(200)
    expect(place(container)).toBeGreaterThan(0)
    // Where it goes changes meanwhile, as the page takes what the hand has chosen.
    const there = place(container)
    rerender(<Dots at={{ a: 200 }} />)
    expect(place(container)).toBe(there)
    await waitFor(() => expect(place(container)).toBe(200))

    hold(() => ({ a: 200 }))
    hold(null)
    await frames(2)
    expect(place(container)).toBe(200)
  })

  it('stands at once where React has it where it is still, and is let go of as it leaves the page', () => {
    const still = { ...OPTIONS, still: true }
    const { container, rerender } = render(<Dots at={{ a: 0 }} options={still} />)
    hold(further)
    rerender(<Dots at={{ a: 50 }} options={still} />)
    expect(place(container)).toBe(60)
    hold(null)
    expect(place(container)).toBe(50)

    const page = (mode: 'visible' | 'hidden') => (
      <Activity mode={mode}>
        <Dots at={{ a: 50 }} options={still} />
      </Activity>
    )
    const kept = render(page('visible'))
    hold(further)
    kept.rerender(page('hidden'))
    kept.rerender(page('visible'))
    expect(place(kept.container)).toBe(50)
  })
})
