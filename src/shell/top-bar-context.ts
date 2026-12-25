import { createContext } from 'react'

/**
 * The top bar a chip is drawn in: `drawn` once the reader has seen it, for one that comes after that to unfold in front of
 * them. An object that stays, read as a chip is first drawn: the bar is not drawn again for it.
 */
export const TopBarContext = createContext<{ drawn: boolean } | null>(null)
