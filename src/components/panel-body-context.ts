import { createContext } from 'react'
import type { RefObject } from 'react'

/** The body of the Panel around: what loads in it has no frame of its own (QueryState), and glides this one. */
export const PanelBodyContext = createContext<RefObject<HTMLElement | null> | null>(null)
