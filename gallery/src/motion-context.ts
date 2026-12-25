// What the Motion page changes of the gallery around it: its motion reduced, as it is where a system asks for it, to see what
// stays and what goes; a state in its top bar. Not kept: a page loaded again follows the system.
import { createContext, useContext } from 'react'

export interface GalleryMotionState {
  reduced: boolean
  setReduced: (reduced: boolean) => void
  /** Whether the top bar says something is wrong: a StateChip that comes, and goes. */
  alarmed: boolean
  setAlarmed: (alarmed: boolean) => void
}

// Outside the gallery's providers (its tests render pages with IoitiProvider alone): the system's, and nothing to change.
export const GalleryMotionContext = createContext<GalleryMotionState>({
  reduced: false,
  setReduced: () => {},
  alarmed: false,
  setAlarmed: () => {},
})

export function useGalleryMotion(): GalleryMotionState {
  return useContext(GalleryMotionContext)
}
