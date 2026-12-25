import { createContext } from 'react'

import type { LivePlace } from '../lib/live-rows.js'

/** Given by a live list to each of its rows, read by what draws the row (TableRow, LiveListItem); null outside one. */
export const LiveRowContext = createContext<LivePlace | null>(null)
