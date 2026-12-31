import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { Columns } from './Columns.js'
import { FilterBar } from './FilterBar.js'

// These are the classes the pages wrote by hand around their controls and their panels: the doctor tells them by
// these (src/lib/recipes.ts), and a change here is a change of what it finds.
describe('a bar of controls (FilterBar)', () => {
  it('lays its controls in a row that wraps, centred, and is nothing more without a name', () => {
    render(
      <FilterBar>
        <button type="button">Open</button>
        <button type="button">Closed</button>
      </FilterBar>,
    )
    const bar = screen.getByRole('button', { name: 'Open' }).parentElement!
    expect(bar.className.split(' ').sort()).toEqual(['flex', 'flex-wrap', 'gap-3', 'items-center'])
    expect(bar).not.toHaveAttribute('role')
  })

  it('lines up the bottoms of fields with a label above, and is a group of its name', async () => {
    render(
      <FilterBar align="end" label="Narrow the list">
        <label>
          Service <select />
        </label>
      </FilterBar>,
    )
    const group = screen.getByRole('group', { name: 'Narrow the list' })
    expect(group.className.split(' ').sort()).toEqual(['flex', 'flex-wrap', 'gap-3', 'items-end'])
    await expectAccessible()
  })

  it('pushes its end apart from its start, each a group of its own', () => {
    render(
      <FilterBar end={<button type="button">Export</button>}>
        <button type="button">Open</button>
      </FilterBar>,
    )
    const start = screen.getByRole('button', { name: 'Open' }).parentElement!
    const end = screen.getByRole('button', { name: 'Export' }).parentElement!
    expect(start.parentElement).toBe(end.parentElement)
    expect(start.parentElement).toHaveClass('flex', 'flex-wrap', 'items-center', 'justify-between', 'gap-3')
    expect(start).toHaveClass('min-w-0', 'flex-wrap', 'gap-3')
    expect(end).toHaveClass('flex-wrap', 'items-center', 'gap-2')
  })
})

describe('parts side by side (Columns)', () => {
  it('is a grid at the page\'s gap, two columns from 1024 px, its parts its columns', () => {
    render(
      <Columns>
        <section aria-label="Queues" />
        <section aria-label="Workers" />
      </Columns>,
    )
    const grid = screen.getByRole('region', { name: 'Queues' }).parentElement!
    expect(grid.className.split(' ').sort()).toEqual(['gap-6', 'grid', 'lg:grid-cols-2'])
    expect(screen.getByRole('region', { name: 'Workers' }).parentElement).toBe(grid)
  })

  it('takes three, or a main column and a side, from the width asked, at a panel\'s gap inside one', () => {
    const { rerender, container } = render(<Columns layout="thirds" from="md">x</Columns>)
    expect((container.firstElementChild as HTMLElement).className.split(' ').sort()).toEqual(['gap-6', 'grid', 'md:grid-cols-3'])
    rerender(<Columns layout="main-side" from="xl" density="compact">x</Columns>)
    expect((container.firstElementChild as HTMLElement).className.split(' ').sort()).toEqual(['gap-4', 'grid', 'xl:grid-cols-[minmax(0,1fr)_18rem]'])
    rerender(<Columns layout="side-main">x</Columns>)
    expect(container.firstElementChild).toHaveClass('lg:grid-cols-[18rem_minmax(0,1fr)]')
  })

  it('can follow the room it has in place of the window, in a frame that is measured', () => {
    const { rerender, container } = render(<Columns layout="main-side" by="room">x</Columns>)
    const room = container.firstElementChild as HTMLElement
    expect(room).toHaveClass('@container')
    expect((room.firstElementChild as HTMLElement).className.split(' ').sort()).toEqual(['@4xl:grid-cols-[minmax(0,1fr)_18rem]', 'gap-6', 'grid'])
    rerender(<Columns by="room" from="md" className="items-start">x</Columns>)
    expect(container.firstElementChild!.firstElementChild).toHaveClass('@2xl:grid-cols-2', 'items-start')
  })
})
