import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'

// One client for every pattern, as an application has one at its root: what the record page changes, the list shows.
const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })

/** TanStack Query for the patterns' pages, which fetch from their made-up server as an application's pages do. */
export function PatternQueries({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}
