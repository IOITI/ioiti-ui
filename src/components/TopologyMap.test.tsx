import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { lineIn, topologyGlide, topologyLine, topologyRows } from '../lib/topology.js'
import { fr } from '../locales/fr.js'
import { expectAccessible } from '../../test/a11y.js'
import { IoitiProvider } from './IoitiProvider.js'
import { TopologyMap } from './TopologyMap.js'
import type { TopologyLink, TopologyNode } from './TopologyMap.js'

const NODES: TopologyNode[] = [
  { id: 'a', name: 'Paris', status: 'ok', statusLabel: 'Leads', details: ['Since 08:42'] },
  { id: 'b', name: 'Lyon', status: 'down' },
  { id: 'c', name: 'Store', status: 'ok', row: 1 },
]
const LINKS: TopologyLink[] = [
  { from: 'a', to: 'b', status: 'down', statusLabel: 'Cut', directed: true },
  { from: 'a', to: 'c', status: 'ok', label: '48 ms' },
  { from: 'a', to: 'nobody', status: 'ok' },
]

afterEach(() => vi.restoreAllMocks())

describe('a map of servers', () => {
  it('says each card and each link in words, but a link to nothing', async () => {
    const { container } = render(<TopologyMap label="The servers" nodes={NODES} links={LINKS} />)
    const map = screen.getByRole('region', { name: 'The servers' })
    expect(within(map).getByText('Leads')).toBeInTheDocument()
    expect(within(map).queryByRole('button')).toBeNull()
    const links = within(within(map).getByRole('list', { name: 'Links' })).getAllByRole('listitem')
    expect(links.map((link) => link.textContent)).toEqual(['Paris to LyonCut', 'Paris to Store · 48 msUp'])
    await expectAccessible(container)
  })

  it('chooses a card, from the keyboard too', async () => {
    const chosen = vi.fn()
    render(<TopologyMap label="The servers" nodes={NODES} links={LINKS} value="a" onChange={chosen} />)
    expect(screen.getByRole('button', { name: /Paris/ })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    expect(chosen).toHaveBeenCalledExactlyOnceWith('b')
  })

  it('draws its links where there is room, a broken line where nothing passes', () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      const name = this.textContent ?? ''
      if (this.tagName !== 'DIV' || name.length > 30) return new DOMRect(0, 0, 900, 400)
      return new DOMRect(name.startsWith('Paris') ? 0 : name.startsWith('Lyon') ? 600 : 300, name.startsWith('Store') ? 300 : 0, 240, 80)
    })
    const { container } = render(<TopologyMap label="The servers" nodes={NODES} links={LINKS} />)
    const lines = [...container.querySelectorAll('line')]
    expect(lines.map((line) => line.getAttribute('stroke-dasharray'))).toEqual(['3 6', null])
    expect(lines.map((line) => line.nextElementSibling !== null)).toEqual([true, false])
    expect(screen.getByRole('list', { name: 'Links' })).toHaveClass('sr-only')
  })

  it('speaks French', () => {
    render(
      <IoitiProvider locale="fr" messages={fr}>
        <TopologyMap label="Les serveurs" nodes={NODES} links={LINKS} />
      </IoitiProvider>,
    )
    expect(within(screen.getByRole('list', { name: 'Liaisons' })).getByText('Paris vers Lyon')).toBeInTheDocument()
  })
})

describe('a map that lives', () => {
  it('marks the card whose state changed, once, and no card that came', () => {
    const { rerender } = render(<TopologyMap label="The servers" nodes={NODES} links={LINKS} />)
    const marked = () => [...document.querySelectorAll('[data-landed]')].map((card) => card.textContent?.slice(0, 4))
    expect(marked()).toEqual([])
    rerender(<TopologyMap label="The servers" links={LINKS} nodes={[NODES[0], { ...NODES[1], status: 'ok' }, NODES[2], { id: 'd', name: 'Lille', status: 'ok' }]} />)
    expect(marked()).toEqual(['Lyon'])
    expect(screen.getByRole('list', { name: 'Links' })).toBeInTheDocument()
  })

  it('takes its cards to their places together, a link that comes drawn from the card that was there', () => {
    const box = (x: number, y: number) => ({ x, y, width: 100, height: 40 })
    const link = { from: 'b', to: 'a' }
    const from = { width: 900, height: 40, boxes: new Map([['a', box(0, 0)]]), links: new Map() }
    const to = { width: 900, height: 40, boxes: new Map([['a', box(100, 0)], ['b', box(400, 0)]]), links: new Map([['b a', link]]) }
    const half = topologyGlide(from, to)!(0.5)
    expect(half.boxes.get('a')).toEqual(box(50, 0))
    expect(half.boxes.get('b')).toEqual(box(400, 0))
    const line = lineIn(half, link)!
    // From a's edge, half-way to b's.
    expect([line.x1, line.x2]).toEqual([275, 156])
    expect(lineIn(topologyGlide(half, to)!(1), link)).toMatchObject({ x1: 394, x2: 206 })
    expect(topologyGlide(from, { ...to, width: 800 })).toBeNull()
  })
})

describe('where a link goes', () => {
  const box = (x: number, y: number) => ({ x, y, width: 100, height: 40 })
  it('is drawn from edge to edge, its words in its middle', () => {
    expect(topologyLine(box(0, 0), box(300, 0))).toEqual({ x1: 106, y1: 20, x2: 294, y2: 20, middle: { x: 200, y: 20 } })
    const down = topologyLine(box(0, 0), box(0, 200))
    expect(down?.y1).toBeCloseTo(46)
    expect(down?.y2).toBeCloseTo(194)
  })
  it('is not drawn between cards that touch, nor from a card to itself', () => {
    expect(topologyLine(box(0, 0), box(104, 0))).toBeNull()
    expect(topologyLine(box(0, 0), box(0, 0))).toBeNull()
  })
  it('puts the nodes in rows, the first on top', () => {
    expect(topologyRows([{ id: 1, row: 1 }, { id: 2 }, { id: 3, row: 1 }]).map((row) => row.map((node) => node.id))).toEqual([[2], [1, 3]])
  })
})
