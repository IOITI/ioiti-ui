import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { fakeAnimations } from '../test/animations.js'
import { PageHeader, Panel } from './Panel.js'
import { QueryState } from './status.js'
import { AdvancedDataTable } from './ui/advanced-data-table.js'

const asked = fakeAnimations(null)

// jsdom lays nothing out: a box as high as its words are long.
beforeEach(() => {
  const real = window.getComputedStyle.bind(window)
  vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => {
    const style = real(element, pseudo)
    return new Proxy(style, {
      get: (of, side) => {
        if (side === 'height') return `${(element.textContent ?? '').length}px`
        const value = Reflect.get(of, side) as unknown
        return typeof value === 'function' ? value.bind(of) : value
      },
    })
  })
})
afterEach(() => vi.restoreAllMocks())

const heights = () => asked.filter(({ frames }) => 'height' in frames[0]).map(({ frames }) => [frames[0].height, frames[1].height])

describe('what loads in a panel', () => {
  const panel = (data: string[] | undefined) => (
    <Panel>
      <QueryState query={{ data, isPending: data === undefined, error: null }} skeleton={<i>…</i>} empty={<p>None yet</p>}>
        {(rows: string[]) => rows.map((row) => <p key={row}>{row}</p>)}
      </QueryState>
    </Panel>
  )

  it('glides the panel from its skeleton to what comes, one block after the other, then to none', async () => {
    const { rerender } = render(panel(undefined))
    rerender(panel(['Lyon', 'Paris']))
    await act(async () => {})
    expect(heights()).toEqual([['1px', '9px']])
    expect(screen.getByText('Lyon').style.animationDelay).toBe('')
    expect(screen.getByText('Paris').style.animationDelay).toBe('40ms')
    rerender(panel([]))
    await act(async () => {})
    expect(heights()[1]).toEqual(['9px', '8px'])
    expect(screen.getByText('None yet')).toHaveClass('animate-reveal')
  })

  it('leaves the panel alone when a row more comes in what is there', async () => {
    const { rerender } = render(panel(['Lyon']))
    rerender(panel(['Lyon', 'Paris']))
    await act(async () => {})
    expect(heights()).toEqual([])
  })
})

describe('a table that loads', () => {
  it('glides from its skeleton to its rows, in one frame', async () => {
    const table = (loading: boolean) => (
      <AdvancedDataTable<{ id: string }> data={[{ id: 'Lyon' }]} columns={[{ id: 'id', header: 'City', accessorKey: 'id' }]} getRowId={(row) => row.id} loading={loading} />
    )
    const { rerender } = render(table(true))
    rerender(table(false))
    await act(async () => {})
    expect(heights()).toHaveLength(1)
    expect(screen.getByRole('table')).toBeInTheDocument()
  })
})

describe('a page whose title comes', () => {
  it('has it fade in over its skeleton; one there from the start is simply there', () => {
    const { rerender, unmount } = render(<PageHeader />)
    rerender(<PageHeader title="Order 42" />)
    expect(screen.getByRole('heading', { name: 'Order 42' }).firstElementChild).toHaveClass('starting:opacity-0')
    unmount()
    render(<PageHeader title="Order 42" />)
    expect(screen.getByRole('heading', { name: 'Order 42' }).firstElementChild).toBeNull()
  })
})
