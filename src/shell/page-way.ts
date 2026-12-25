// Where a page comes from as one goes to it: from where it stands beside the one left, in the menu or under it.
import { isUnder, menuEntry, sidebarSections } from './navigation.js'
import type { Menu } from './navigation.js'

/** The side a page comes from. */
export type PageWay = 'below' | 'above' | 'right' | 'left'

/** An address, as the shell is given it. */
export interface PageAddress {
  pathname: string
  search?: string
}

/** The entries of a menu, by their ids, from the top of the sidebar to its foot. */
function menuOrder(menu: Menu): string[] {
  const sections = sidebarSections(menu)
  const atFoot = sections.filter((section) => section.place === 'footer')
  return [...sections.filter((section) => section.place !== 'footer'), ...atFoot].flatMap(({ items }) =>
    items.flatMap(({ id, children = [] }) => [id, ...children.map((child) => child.id)]),
  )
}

/**
 * The side the page at *to* comes from, for a reader who was at *from*. A neighbour, as its link says it is (`rel`:
 * `next`, `prev`), from the right or the left; another entry of the menu, or a page under it, from below or above, as it
 * stands in the sidebar; a page under the one left from the right, and the one it was under from the left. None where the
 * two are not told apart so: a record from another by a link that says nothing, an address that is no page of the menu.
 */
export function pageWay(menu: Menu, from: PageAddress, to: PageAddress, rel = ''): PageWay | null {
  const says = rel.toLowerCase().split(/\s+/)
  if (says.includes('next')) return 'right'
  if (says.includes('prev')) return 'left'
  const was = menuEntry(menu, from.pathname, from.search)
  const is = menuEntry(menu, to.pathname, to.search)
  if (!was || !is) return null
  if (was.id !== is.id) {
    const order = menuOrder(menu)
    return order.indexOf(is.id) > order.indexOf(was.id) ? 'below' : 'above'
  }
  if (from.pathname === to.pathname) return null
  if (isUnder(to.pathname, from.pathname)) return 'right'
  return isUnder(from.pathname, to.pathname) ? 'left' : null
}
