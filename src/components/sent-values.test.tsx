// Values sent elsewhere (a press on the track, a key, a day chosen) go there; under the hand, they are there at once.
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { RangeSlider, Slider } from './Slider.js'
import { ResizableHandle, ResizablePanel, ResizablePanels } from './ResizablePanels.js'
import { Calendar } from './ui/calendar.js'
import { Sheet, SheetContent, SheetTitle } from './ui/flysheet.js'
import { fakeAnimations } from '../test/animations.js'

const GOES = 'motion-safe:transition-[left,width]'

describe('a slider’s thumb', () => {
  const thumbs = () => [...document.querySelectorAll<HTMLElement>('[data-thumb]')]

  it('is drawn where the browser has its own, hidden from a screen reader', () => {
    render(<Slider label="Risk" value={25} />)
    expect(thumbs()).toHaveLength(1)
    expect(thumbs()[0].style.left).toBe('calc(0.25 * (100% - 1rem))')
    expect(thumbs()[0]).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('slider', { name: 'Risk' })).toHaveValue('25')
  })

  it('goes where a press or a key sends it, and is under the finger while dragged', () => {
    render(<Slider label="Risk" defaultValue={25} />)
    const input = screen.getByRole('slider')
    expect(thumbs()[0]).toHaveClass(GOES)
    fireEvent.pointerDown(input)
    fireEvent.change(input, { target: { value: '80' } })
    expect(thumbs()[0]).toHaveClass(GOES)
    fireEvent.pointerMove(input)
    expect(thumbs()[0]).not.toHaveClass(GOES)
    fireEvent.pointerUp(input)
    expect(thumbs()[0]).toHaveClass(GOES)
    fireEvent.pointerMove(input)
    expect(thumbs()[0]).toHaveClass(GOES)
  })

  it('is drawn for each end of a range', () => {
    render(<RangeSlider label="Price" defaultValue={[20, 60]} />)
    expect(thumbs().map((thumb) => thumb.style.left)).toEqual(['calc(0.2 * (100% - 1rem))', 'calc(0.6 * (100% - 1rem))'])
  })
})

describe('a calendar’s range', () => {
  const day = (name: RegExp) => screen.getByRole('button', { name })
  const bands = () => [...document.querySelectorAll<HTMLElement>('[data-band]')]

  it('is one band a week, there at once under the pointer and going to a day chosen by key', async () => {
    const user = userEvent.setup()
    render(<Calendar mode="range" defaultMonth={new Date(2026, 11, 1)} weekStartsOn={1} locale="en-GB" />)
    await user.click(day(/10 December 2026/))
    expect(bands()).toHaveLength(0)
    await user.hover(day(/16 December 2026/))
    // Thursday to Sunday, then Monday to Wednesday.
    expect(bands().map((band) => [band.style.left, band.style.getPropertyValue('--band')])).toEqual([['6.75rem', '9rem'], ['0rem', '6.75rem']])
    expect(bands()[0]).not.toHaveClass(GOES)
    await user.unhover(day(/16 December 2026/))
    fireEvent.mouseLeave(screen.getByRole('grid'))
    expect(bands()).toHaveLength(0)
    day(/16 December 2026/).focus()
    await user.keyboard('{Enter}')
    expect(bands()).toHaveLength(2)
    expect(bands()[0]).toHaveClass(GOES, 'motion-safe:starting:w-0')
  })
})

describe('panels resized', () => {
  it('go to the size a key sends them to, and follow a drag at once', () => {
    render(
      <ResizablePanels>
        <ResizablePanel defaultSize={50} label="List">One</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={50} label="Detail">Two</ResizablePanel>
      </ResizablePanels>,
    )
    const pane = () => screen.getByText('One')
    const handle = screen.getByRole('separator')
    const goes = 'motion-safe:transition-[flex-grow,visibility]'
    expect(pane()).toHaveClass(goes)
    fireEvent.pointerDown(handle, { button: 0, clientX: 10 })
    expect(pane()).not.toHaveClass(goes)
    fireEvent.pointerUp(handle)
    expect(pane()).toHaveClass(goes)
  })
})

describe('a sheet that pushes the page', () => {
  const asked = fakeAnimations()

  it('has the page make room as it comes, and at once as it is resized', () => {
    vi.stubGlobal('innerWidth', 1600)
    render(
      <Sheet open>
        <SheetContent type="push" resizable size={400}>
          <SheetTitle>Order</SheetTitle>
        </SheetContent>
      </Sheet>,
    )
    const room = () => asked.filter(({ box }) => box === document.body).map(({ frames }) => frames)
    expect(room()).toEqual([[{ marginRight: expect.stringMatching(/^(0(px)?|)$/) as string }, { marginRight: '400px' }]])
    fireEvent.keyDown(screen.getByRole('separator'), { key: 'ArrowLeft' })
    expect(document.body.style.marginRight).not.toBe('400px')
    expect(room()).toHaveLength(1)
    vi.unstubAllGlobals()
  })
})
