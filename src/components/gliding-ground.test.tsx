import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MotionConfig } from 'framer-motion'
import type { ReactElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { DropdownMenu } from './DropdownMenu.js'
import { GlidingGround } from './gliding-ground.js'
import { MultiSelect } from './MultiSelect.js'
import { Button } from './ui/button.js'
import { Combobox } from './ui/combobox.js'
import { SelectMenu } from './ui/spring-select.js'
import { SplitButton } from './ui/split-button.js'

const ROWS = '[data-row], [role="option"], [role="menuitem"]'
const ROW_HEIGHT = 32

/** What is above the first row, in pixels: jsdom lays nothing out, each row is given its place. */
let above = 0

beforeEach(() => {
  above = 0
  vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) {
    const list = this.closest('[data-list], [role="listbox"], [role="menu"]')
    return above + ROW_HEIGHT * Array.from(list?.querySelectorAll(ROWS) ?? []).indexOf(this)
  })
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
    return this.matches(ROWS) ? ROW_HEIGHT : 0
  })
})

afterEach(() => {
  vi.restoreAllMocks()
})

/** The ground drawn in the list: the only thing of it no screen reader hears of. */
const groundIn = (list: HTMLElement) => list.querySelector<HTMLElement>('.bg-surface-hover[aria-hidden="true"]')

/** Where the ground stands, in pixels from the top of its list. */
const topOf = (ground: HTMLElement | null) => {
  const moved = /translateY\((-?[\d.]+)px\)/.exec(ground?.style.transform ?? '')
  return moved ? Number(moved[1]) : 0
}

function List({ marked, rows = ['one', 'two', 'three'], danger }: { marked: string | null; rows?: string[]; danger?: string }) {
  return (
    <div data-list data-testid="list">
      <GlidingGround row={() => (marked ? document.getElementById(marked) : null)} className="inset-x-1" />
      {rows.map((row) => (
        <p key={row} id={row} data-row data-tone={row === danger ? 'danger' : undefined}>
          {row}
        </p>
      ))}
    </div>
  )
}

describe('GlidingGround', () => {
  it('appears in place under the row marked, then goes to the next one', async () => {
    const { rerender } = render(<List marked={null} />)
    const list = screen.getByTestId('list')
    expect(groundIn(list)).toBeNull()

    rerender(<List marked="two" />)
    expect(topOf(groundIn(list))).toBe(ROW_HEIGHT)
    expect(groundIn(list)).toHaveStyle({ height: '32px' })

    const seen = new Set<number>()
    rerender(<List marked="three" />)
    await waitFor(
      () => {
        seen.add(topOf(groundIn(list)))
        expect(topOf(groundIn(list))).toBe(2 * ROW_HEIGHT)
      },
      { interval: 5 },
    )
    // On its way, not there at once.
    expect([...seen].some((top) => top > ROW_HEIGHT && top < 2 * ROW_HEIGHT)).toBe(true)

    rerender(<List marked={null} />)
    expect(groundIn(list)).toBeNull()
  })

  it('goes at once with the row it is under, moved by what comes above it', async () => {
    const { rerender } = render(<List marked="two" />)
    const list = screen.getByTestId('list')
    const seen = new Set<number>()
    above = 100
    rerender(<List marked="two" />)
    await waitFor(
      () => {
        seen.add(topOf(groundIn(list)))
        expect(topOf(groundIn(list))).toBe(100 + ROW_HEIGHT)
      },
      { interval: 5 },
    )
    expect([...seen].every((top) => top === ROW_HEIGHT || top === 100 + ROW_HEIGHT)).toBe(true)
  })

  it('is on its row at once where motion is reduced', async () => {
    const list = (marked: string) => (
      <MotionConfig reducedMotion="always">
        <List marked={marked} />
      </MotionConfig>
    )
    const { rerender } = render(list('one'))
    const seen = new Set<number>()
    rerender(list('three'))
    await waitFor(
      () => {
        seen.add(topOf(groundIn(screen.getByTestId('list'))))
        expect(topOf(groundIn(screen.getByTestId('list')))).toBe(2 * ROW_HEIGHT)
      },
      { interval: 5 },
    )
    expect([...seen].every((top) => top === 0 || top === 2 * ROW_HEIGHT)).toBe(true)
  })

  it('is in the accent’s tint, but under a dangerous action, whose red is read on the neutral one', () => {
    const { rerender } = render(<List marked="one" danger="two" />)
    const list = screen.getByTestId('list')
    expect(groundIn(list)).toHaveClass('accent:bg-brand-soft')
    rerender(<List marked="two" danger="two" />)
    expect(groundIn(list)).not.toHaveClass('accent:bg-brand-soft')
  })
})

const PLANS = [
  { value: 'solo', label: 'Solo' },
  { value: 'team', label: 'Team' },
  { value: 'company', label: 'Company' },
]

/** Each list that opens beside its trigger, and how it is opened. */
const LISTS: { name: string; element: ReactElement; open: () => HTMLElement; list: 'listbox' | 'menu' }[] = [
  {
    name: 'DropdownMenu',
    element: (
      <DropdownMenu label="Plans" trigger={<Button>Choose</Button>} items={PLANS.map(({ label }) => ({ label, onSelect: () => {} }))} />
    ),
    open: () => screen.getByRole('button', { name: 'Choose' }),
    list: 'menu',
  },
  {
    name: 'SplitButton',
    element: <SplitButton label="Save" menuLabel="Choose" options={PLANS} />,
    open: () => screen.getByRole('button', { name: 'Choose' }),
    list: 'menu',
  },
  { name: 'SelectMenu', element: <SelectMenu label="Choose" options={PLANS} />, open: () => screen.getByRole('combobox'), list: 'listbox' },
  { name: 'MultiSelect', element: <MultiSelect label="Choose" options={PLANS} />, open: () => screen.getByRole('combobox'), list: 'listbox' },
  { name: 'Combobox', element: <Combobox aria-label="Choose" options={PLANS} />, open: () => screen.getByRole('combobox'), list: 'listbox' },
]

describe.each(LISTS)('$name', ({ element, open, list: role }) => {
  it('has one ground, under the row the keys are on, then the one under the pointer', async () => {
    const user = userEvent.setup()
    render(element)
    await user.click(open())
    const list = await screen.findByRole(role)
    const row = (label: string) => screen.getByRole(role === 'menu' ? 'menuitem' : 'option', { name: label })
    await waitFor(() => expect(topOf(groundIn(list))).toBe(row('Solo').offsetTop))

    await user.keyboard('{ArrowDown}')
    await waitFor(() => expect(topOf(groundIn(list))).toBe(row('Team').offsetTop))
    await user.hover(row('Company'))
    await waitFor(() => expect(topOf(groundIn(list))).toBe(row('Company').offsetTop))

    // The rows draw none of their own, and stand over it.
    expect(list.querySelectorAll('.bg-surface-hover')).toHaveLength(1)
    for (const { label } of PLANS) {
      expect(row(label)).toHaveClass('relative')
      expect(row(label).className).not.toMatch(/bg-surface-hover|bg-brand-soft/)
    }
  })
})
