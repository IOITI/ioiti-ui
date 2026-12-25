import { createContext, useContext, useEffect, useLayoutEffect, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'

import { useAppName } from '../components/app-context.js'
import { useMessages } from '../components/locale-context.js'
import { trailFor } from './navigation.js'
import type { Crumb, Menu, PageName } from './navigation.js'

/** A page's name, with the address it was given for. */
export interface Named extends PageName {
  pathname: string
}

export interface Publisher {
  pathname: string
  publish: Dispatch<SetStateAction<Named | null>>
}

/** Where a page gives its name: the shell's (PageTrailProvider). */
export const PublisherContext = createContext<Publisher | null>(null)
/** The name the page shown gave, read by the top bar. */
export const NamedContext = createContext<Named | null>(null)
/** The menu, and the address of the page shown (its query too): what the trail is made from. */
export interface Trail {
  menu: Menu
  pathname: string
  /** The address's query (`?tab=open`), for a menu whose entries say some (`/orders?tab=open`); `''` without. */
  search: string
}

/** The name of a page, as the link that led to it said it: the shell's, which hears the links followed in it. */
export const OpenedNameContext = createContext<(pathname: string) => string | undefined>(() => undefined)
/** The menu, and the address of the page shown: what the trail is made from. */
export const TrailContext = createContext<Trail | null>(null)
/** Whether the pages here name the browser's tab: not those of a shell drawn in a page (a demo, a preview). */
export const TabTitleContext = createContext(true)

/**
 * Gives the trail of the top bar the name of the page and the pages between
 * its entry of the menu and itself. PageHeader does it with its title; outside
 * the shell (the tests of a page alone) it does nothing. A page that does not
 * know its name yet gives none: the trail says "…".
 */
export function usePageName(title: string | undefined, parents?: Crumb[]) {
  const publisher = useContext(PublisherContext)
  // Compared by value: a page builds its parents again at each render.
  const parentsKey = JSON.stringify(parents ?? [])
  // Before the page is painted, or its trail would show "…" for a frame.
  useLayoutEffect(() => {
    if (!publisher || title === undefined) return
    const named: Named = { pathname: publisher.pathname, title, parents: JSON.parse(parentsKey) as Crumb[] }
    publisher.publish(named)
    return () => publisher.publish((current) => (current === named ? null : current))
  }, [publisher, title, parentsKey])
}

/**
 * The tab says which page it is: several are often open side by side. Its title is the page's,
 * then the application's name when IoitiProvider was given one ("Orders · My App"); a page named
 * as the application (its sign-in page) says the name once. Not a page of a shell drawn in a page
 * (`tabTitle={false}`, the default of a shell inside another). A page that does not know its name yet leaves the tab the
 * application's.
 */
export function useTabTitle(title: string | undefined) {
  const appName = useAppName()
  const names = useContext(TabTitleContext)
  useEffect(() => {
    // A page of a shell drawn in a page leaves the tab to the page around it.
    if (!names || title === undefined) return
    const before = document.title
    document.title = appName && appName !== title ? `${title} · ${appName}` : title
    return () => {
      document.title = appName ?? before
    }
  }, [title, appName, names])
}

/** The name of the page shown, as the link that led to it said it (`data-page-name`), for a page that does not know its own yet. */
export function useOpenedName(): string | undefined {
  const pathname = useContext(TrailContext)?.pathname
  const nameOf = useContext(OpenedNameContext)
  const read = () => ({ pathname, name: pathname === undefined ? undefined : nameOf(pathname) })
  const [opened, setOpened] = useState(read)
  if (opened.pathname === pathname) return opened.name
  // Another record in the same page (AppShell's `pageOf`).
  const next = read()
  setOpened(next)
  return next.name
}

/** The menu and the address of the page shown; null outside the shell. */
export function useTrail(): Trail | null {
  return useContext(TrailContext)
}

/** The trail of the page shown, after Home, in the provider's language; nothing outside the shell. */
export function usePageTrail(): Crumb[] {
  const trail = useContext(TrailContext)
  const named = useContext(NamedContext)
  const words = useMessages().shell
  return trail ? trailFor(trail.menu, trail.pathname, named, trail.search, words) : []
}
