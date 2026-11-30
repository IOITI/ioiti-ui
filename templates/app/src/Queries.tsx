import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import type { ReactNode } from 'react'

import { ApiError } from './api'

/**
 * What the pages fetch, kept and asked again by TanStack Query: one client for the application, made where its routes
 * are drawn (in the browser, and in each test). A refusal of the server (a 4xx) is not asked again.
 */
export function Queries({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < 2 } },
      }),
  )
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}
