import { useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'

import { comeInTurn } from '../lib/in-turn.js'
import type { InTurn } from '../lib/in-turn.js'
import { isMotionReduced } from '../lib/motion.js'
import { ledTo } from './followed-link.js'
import type { FollowedLink } from './followed-link.js'
import type { Menu } from './navigation.js'
import { pageWay } from './page-way.js'
import type { PageWay } from './page-way.js'

/** On <html>, the side the page that arrives comes from: its picture then only fades (motion.css), as its blocks move. */
export const PAGE_WAY_ATTRIBUTE = 'data-page-way'

/** How far from its place each block of the page starts, on its way. */
const FROM: Record<PageWay, InTurn> = { below: { y: 12 }, above: { y: -12 }, right: { x: 14 }, left: { x: -14 } }

/** Whether the browser is changing the page in one of its view transitions; one that does not know to say it says no. */
function inViewTransition(): boolean {
  try {
    return document.documentElement.matches(':active-view-transition')
  } catch {
    return false
  }
}

/** Takes the way away once the page has arrived: before, its picture would start again, on its other animation. */
function forget() {
  if (inViewTransition()) window.setTimeout(forget, 200)
  else document.documentElement.removeAttribute(PAGE_WAY_ATTRIBUTE)
}

export interface PageArrival {
  main: RefObject<HTMLElement | null>
  /** Gives the link that led here, once (`useFollowedLink`). */
  takeLink: () => FollowedLink | null
  menu: Menu
  /** The page shown (AppShell's `pageOf`), and its address. */
  page: string
  pathname: string
  search?: string
}

/**
 * Another page comes from where it stands beside the one left (`pageWay`), its blocks one after the other. In the layout
 * effect React runs inside the browser's change of page: what it starts is part of it. Without one (Back, a browser that
 * has none) the page is there at once; where nothing says its side, or motion is reduced, it arrives as motion.css says.
 */
export function usePageArrival({ main, takeLink, menu, page, pathname, search }: PageArrival) {
  const last = useRef({ page, pathname, search })
  useLayoutEffect(() => {
    const from = last.current
    last.current = { page, pathname, search }
    if (from.page === page) return
    const link = takeLink()
    const root = document.documentElement
    root.removeAttribute(PAGE_WAY_ATTRIBUTE)
    const blocks = main.current?.firstElementChild
    const way = pageWay(menu, from, { pathname, search }, ledTo(link, pathname) ? link.rel : '')
    if (!blocks || !way || isMotionReduced() || !inViewTransition()) return
    root.setAttribute(PAGE_WAY_ATTRIBUTE, way)
    window.setTimeout(forget, 400)
    comeInTurn(blocks, FROM[way])
  }, [main, takeLink, menu, page, pathname, search])
}
