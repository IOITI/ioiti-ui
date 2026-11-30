import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import { Outlet, useNavigate } from 'react-router'

import { LinkProvider } from '../components/LinkProvider.js'
import { ToastProvider } from '../components/ToastProvider.js'
import { createPendingAddress, PendingAddressContext } from './address-context.js'
import { RouterLink } from './RouterLink.js'

/** The props of `RouterRoot`. */
export interface RouterRootProps {
  /** The pages; the router's child routes (`<Outlet />`) by default. */
  children?: ReactNode
  /** Classes of the toasts' frame, to move them (above a bar fixed at the bottom of a page: `bottom-20`). */
  toastWrapperClassName?: string
}

/**
 * The root route of an application on React Router: every link of ioiti-ui goes through the
 * router (opened in another tab with a modifier, as any link), the toasts are shown, and the changes made to the
 * address in one moment by the hooks under it (useAddressParam, useAddressRange, useAddressTable) all land.
 */
export function RouterRoot({ children, toastWrapperClassName }: RouterRootProps) {
  const navigate = useNavigate()
  const navigateTo = useCallback((to: string | number) => {
    if (typeof to === 'number') void navigate(to)
    else void navigate(to)
  }, [navigate])
  const [pending] = useState(createPendingAddress)
  return (
    <PendingAddressContext.Provider value={pending}>
      <LinkProvider component={RouterLink} navigate={navigateTo}>
        <ToastProvider wrapperClassName={toastWrapperClassName}>{children ?? <Outlet />}</ToastProvider>
      </LinkProvider>
    </PendingAddressContext.Provider>
  )
}
