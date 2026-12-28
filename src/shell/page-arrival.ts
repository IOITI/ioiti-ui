import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'

import { comeInTurn } from '../lib/in-turn.js'
import type { InTurn } from '../lib/in-turn.js'
import { isMotionReduced } from '../lib/motion.js'
import { leadsTo, markOpening, wordsOf } from './followed-link.js'
import type { FollowedLink, FollowedLinks } from './followed-link.js'
import type { Menu } from './navigation.js'
import { returnTo } from './page-return.js'
import type { Visit } from './page-return.js'
import { pageWay } from './page-way.js'
import type { PageWay } from './page-way.js'

/** On <html>, the side the page that arrives comes from: its picture then only fades (motion.css), as its blocks move. */
export const PAGE_WAY_ATTRIBUTE = 'data-page-way'

/** How far from its place each block of the page starts, on its way. */
const FROM: Record<PageWay, InTurn> = { below: { y: 12 }, above: { y: -12 }, right: { x: 14 }, left: { x: -14 } }

/** The most visits kept. */
const VISITS = 50

/** Whether the browser is changing the page in one of its view transitions; one that does not know to say it says no. */
function inViewTransition(): boolean {
  try {
    return document.documentElement.matches(':active-view-transition')
  } catch {
    return false
  }
}

/** Takes away what is written for the time of a change of page, once it is over: before, its pictures would start again. */
function forget() {
  if (inViewTransition()) {
    window.setTimeout(forget, 200)
    return
  }
  document.documentElement.removeAttribute(PAGE_WAY_ATTRIBUTE)
  markOpening()
}

/** The page's title, where it says on one line what the link that led to it said: that name travels from one to the other. */
function titleOf(main: HTMLElement, link: FollowedLink): HTMLElement | undefined {
  const title = main.querySelector('h1')
  if (!title || !link.opening || wordsOf(title) !== link.words) return undefined
  return title.clientHeight < 1.8 * Number.parseFloat(getComputedStyle(title).lineHeight) ? title : undefined
}

export interface PageArrival {
  main: RefObject<HTMLElement | null>
  /** What the page scrolls in: itself, or the window (`usePageScroll`). */
  scroller: RefObject<HTMLElement | null>
  links: FollowedLinks
  menu: Menu
  /** The page shown (AppShell's `pageOf`), and its address. */
  page: string
  pathname: string
  search?: string
  /** The visit it is, among those the browser keeps, and whether one came back to it. */
  visitKey?: string
  returned: boolean
}

/**
 * Another page. It comes from where it stands beside the one left (`pageWay`), its blocks one after the other, the name of
 * the row that opened it growing into its title: in the layout effect React runs inside the browser's change of page, what
 * it starts is part of it. Without one (a browser that has none) it is there at once; where nothing says its side, or
 * motion is reduced, it arrives as motion.css says. One that is come back to (Back, Forward) is as it was left
 * (`returnTo`). Gives what says, once, whether the page that has just come was brought back so: a part its address names is
 * then not where one was.
 */
export function usePageArrival({ main, scroller, links, menu, page, pathname, search, visitKey, returned }: PageArrival): () => boolean {
  const last = useRef({ page, pathname, search, visitKey })
  const visits = useRef(new Map<string, Visit>())
  const back = useRef(false)
  // What stops the page being brought back to what it was: another page does, never another menu or another query, which
  // come while its rows are still awaited.
  const stop = useRef<() => void>(undefined)

  useLayoutEffect(() => {
    const from = last.current
    last.current = { page, pathname, search, visitKey }
    if (from.page === page) return
    stop.current?.()
    stop.current = undefined
    const link = links.take()
    const left = from.visitKey === undefined ? undefined : visits.current.get(from.visitKey)
    const led = link !== null && leadsTo(link.pathname, pathname)
    // Left by Back or Forward, it keeps the row one opened from it before; by the menu, or by no link, it has none.
    if (left && !returned) left.link = led && link.inPage ? link.href : undefined
    const root = document.documentElement
    root.removeAttribute(PAGE_WAY_ATTRIBUTE)

    const visit = returned && visitKey !== undefined ? visits.current.get(visitKey) : undefined
    back.current = visit !== undefined
    if (!main.current) return
    if (visit && scroller.current) {
      stop.current = returnTo(main.current, scroller.current, visit)
      return
    }

    if (isMotionReduced() || !inViewTransition()) return
    const way = pageWay(menu, from, { pathname, search }, led ? link.rel : '')
    const title = led ? titleOf(main.current, link) : undefined
    if (title) markOpening(title)
    if (way) root.setAttribute(PAGE_WAY_ATTRIBUTE, way)
    window.setTimeout(forget, 400)
    if (way && main.current.firstElementChild) comeInTurn(main.current.firstElementChild, FROM[way])
  }, [main, scroller, links, menu, page, pathname, search, visitKey, returned])
  useEffect(() => () => stop.current?.(), [])

  // How far down the page is, kept as it is scrolled: once it is left, its frame is gone, or scrolls the next one.
  useEffect(() => {
    const shown = main.current
    const frame = scroller.current
    if (!frame || visitKey === undefined) return
    const kept = visits.current
    const visit = kept.get(visitKey) ?? { top: frame.scrollTop }
    kept.delete(visitKey)
    kept.set(visitKey, visit)
    if (kept.size > VISITS) kept.delete(kept.keys().next().value!)
    const keep = () => {
      if (main.current === shown) visit.top = frame.scrollTop
    }
    frame.addEventListener('scroll', keep, { passive: true })
    return () => frame.removeEventListener('scroll', keep)
  }, [main, scroller, page, visitKey])

  return useCallback(() => {
    const was = back.current
    back.current = false
    return was
  }, [])
}
