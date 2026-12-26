import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRef, useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { fakeAnimations } from '../test/animations.js'
import { onlyOne, useSentMark } from './sent-mark.js'

const FILL = { className: 'fill', bare: { 'background-color': 'transparent' }, behind: true }

function Row({ start = 'a' }: { start?: string }) {
  const [chosen, setChosen] = useState(start)
  const box = useRef<HTMLDivElement>(null)
  useSentMark(() => onlyOne(box.current, '[aria-pressed="true"]'), FILL)
  return (
    <div ref={box}>
      {['a', 'b', 'c'].map((each) => (
        <button key={each} aria-pressed={chosen === each || chosen === 'all'} onClick={() => setChosen(each)}>
          {each}
        </button>
      ))}
      <button onClick={() => setChosen('none')}>none</button>
      <button onClick={() => setChosen('all')}>all</button>
    </div>
  )
}

const asked = fakeAnimations(null)
const marks = () => document.querySelectorAll('.fill')
const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))

// Each button is 60 px wide, 70 px after the one before it; what is drawn in one is where its frames start.
beforeEach(() => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const left = ['a', 'b', 'c'].indexOf(this.textContent ?? '') * 70
    return new DOMRect(left, 10, 60, 32)
  })
})
afterEach(() => {
  vi.restoreAllMocks()
  document.documentElement.removeAttribute('data-reduced-motion')
})

describe('the mark of what is chosen', () => {
  it('goes from what had it to what has it, drawn there, then taken away: at rest each is as it was drawn', async () => {
    render(<Row />)
    expect(marks()).toHaveLength(0)
    await press('b')
    const b = screen.getByRole('button', { name: 'b' })
    // Chosen at once, for the reader as for a screen reader: only the mark is on its way.
    expect(b).toHaveAttribute('aria-pressed', 'true')
    expect(marks()).toHaveLength(1)
    expect(b).toContainElement(marks()[0] as HTMLElement)
    expect(marks()[0]).toHaveAttribute('aria-hidden', 'true')
    expect(asked).toHaveLength(1)
    expect(asked[0].frames[0]).toMatchObject({ left: '-70px', top: '0px', width: '60px' })
    // Its own ground is off meanwhile, and it goes behind the others.
    expect(b.style.backgroundColor).toBe('transparent')
    expect(b.style.zIndex).toBe('-1')
    await vi.waitFor(() => expect(marks()).toHaveLength(0))
    expect(b.getAttribute('style') ?? '').toBe('')
  })

  it('goes on from where it is when another is chosen meanwhile, and is one', async () => {
    render(<Row />)
    await press('b')
    await press('c')
    expect(marks()).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'c' })).toContainElement(marks()[0] as HTMLElement)
    expect(screen.getByRole('button', { name: 'b' }).getAttribute('style') ?? '').toBe('')
  })

  it('is sent nowhere where nothing is chosen, or more than one, nor from there', async () => {
    render(<Row />)
    await press('none')
    await press('b')
    await press('all')
    await press('c')
    expect(asked).toHaveLength(0)
    expect(marks()).toHaveLength(0)
  })

  it('is there at once where motion is reduced, and leaves nothing as its page goes', async () => {
    document.documentElement.setAttribute('data-reduced-motion', 'always')
    const { unmount } = render(<Row />)
    await press('b')
    expect(asked).toHaveLength(0)
    document.documentElement.setAttribute('data-reduced-motion', 'never')
    await press('c')
    expect(marks()).toHaveLength(1)
    act(() => unmount())
    expect(marks()).toHaveLength(0)
  })
})
