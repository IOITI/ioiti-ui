import type { ReactNode } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router'

import { AppShell } from '../shell/AppShell.js'
import type { AppShellProps } from '../shell/AppShell.js'

/** The props of `RouterAppShell`. */
export type RouterAppShellProps<S extends string = string> = Omit<AppShellProps<S>, 'pathname' | 'hash' | 'search' | 'visitKey' | 'returned' | 'children'> & {
  /** The page; the router's child routes (`<Outlet />`) by default. */
  children?: ReactNode
}

/**
 * AppShell, for the layout route of an application on React Router: the address is the router's, its query and part too, and
 * which visit it is, for Back.
 */
export function RouterAppShell<S extends string = string>({ children, ...props }: RouterAppShellProps<S>) {
  const { pathname, hash, search, key } = useLocation()
  const returned = useNavigationType() === 'POP'
  return (
    <AppShell {...props} pathname={pathname} hash={hash} search={search} visitKey={key} returned={returned}>
      {children ?? <Outlet />}
    </AppShell>
  )
}
