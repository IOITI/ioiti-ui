import { createContext } from 'react'
import type { RefObject } from 'react'

/**
 * Whether the top bar a chip is drawn in is in front of the reader already: one that comes after that unfolds there. A ref,
 * read as a chip is first drawn: the bar is not drawn again for it.
 */
export const TopBarContext = createContext<RefObject<boolean> | null>(null)
