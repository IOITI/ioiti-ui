// Whether the gallery's motion is reduced, as it is where a system asks for it: a switch of its Motion page, to see what
// stays and what goes. Not kept: a page loaded again follows the system.
import { createContext, useContext } from 'react'

export interface GalleryMotionState {
  reduced: boolean
  setReduced: (reduced: boolean) => void
}

// Outside the gallery's providers (its tests render pages with IoitiProvider alone): the system's, and nothing to change.
export const GalleryMotionContext = createContext<GalleryMotionState>({ reduced: false, setReduced: () => {} })

export function useGalleryMotion(): GalleryMotionState {
  return useContext(GalleryMotionContext)
}
