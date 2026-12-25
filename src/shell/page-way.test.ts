import { describe, expect, it } from 'vitest'

import { MENU } from '../test/menu.js'
import type { Menu } from './navigation.js'
import { pageWay } from './page-way.js'

const way = (from: string, to: string, rel?: string, menu: Menu = MENU) => pageWay(menu, { pathname: from }, { pathname: to }, rel)

describe('where a page comes from', () => {
  it('is where it stands in the sidebar: below or above the one left', () => {
    expect(way('/', '/orders')).toBe('below')
    expect(way('/orders', '/settings')).toBe('below')
    expect(way('/settings', '/reports')).toBe('above')
    // A page under another entry: its entry's place.
    expect(way('/orders/42', '/library/assets/blue-logo')).toBe('below')
    expect(way('/library/assets/blue-logo', '/customers')).toBe('above')
  })

  it('is the right for a page under the one left, the left for the one it was under', () => {
    expect(way('/orders', '/orders/42')).toBe('right')
    expect(way('/orders/42', '/orders/42/lines')).toBe('right')
    expect(way('/orders/42/lines', '/orders')).toBe('left')
  })

  it('is the side its link says, for a neighbour', () => {
    expect(way('/orders/42', '/orders/43', 'next')).toBe('right')
    expect(way('/orders/42', '/orders/41', 'nofollow PREV')).toBe('left')
    expect(way('/orders/42', '/orders/43')).toBeNull()
  })

  it('is nowhere for an address that is no page of the menu, nor for the page shown', () => {
    expect(way('/orders', '/sign-in')).toBeNull()
    expect(way('/nowhere', '/orders')).toBeNull()
    expect(way('/orders', '/orders')).toBeNull()
  })

  it('follows the sidebar as it is drawn: entries under another, sections at its foot last', () => {
    const menu: Menu = {
      sections: [{ id: 'Help', place: 'footer' }, 'Work'],
      entries: [
        { id: 'help', path: '/help', label: 'Help', section: 'Help' },
        { id: 'rules', path: '/rules', label: 'Rules', section: 'Work' },
        { id: 'runs', path: '/runs', label: 'Runs', section: 'Work' },
        { id: 'library', path: '/library', label: 'Library', section: 'Work', parent: 'rules' },
        { id: 'open', path: '/runs?state=open', label: 'Open runs', section: 'Work', parent: 'runs' },
      ],
    }
    expect(way('/runs', '/library', undefined, menu)).toBe('above')
    expect(way('/runs', '/help', undefined, menu)).toBe('below')
    // Two entries of one address, told apart by its query.
    expect(pageWay(menu, { pathname: '/runs' }, { pathname: '/runs', search: '?state=open' })).toBe('below')
  })
})
