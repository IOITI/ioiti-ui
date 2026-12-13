import { createContext, useContext } from 'react'

/**
 * Where a Section stands: the level of its heading, one under the title of what holds it, and whether it is in a
 * frame of small titles (a panel, another section), where its title is a panel's size rather than one step above the
 * text. Given by what holds sections (a sheet, a dialog, a panel, a section); a page's own is the default.
 */
export interface SectionPlace {
  level: 2 | 3 | 4 | 5 | 6
  compact: boolean
}

/** On a page: an h2, under the page's h1, as a panel's title. */
const PAGE: SectionPlace = { level: 2, compact: false }

/** Under a sheet's or a dialog's title, an h2. */
export const IN_A_LAYER: SectionPlace = { level: 3, compact: false }

export const SectionContext = createContext<SectionPlace>(PAGE)

/** Where a Section stands. */
export function useSectionPlace(): SectionPlace {
  return useContext(SectionContext)
}

/** The place of what is under a heading of this level, in a frame of small titles. */
export function under(level: number): SectionPlace {
  return { level: Math.min(level + 1, 6) as SectionPlace['level'], compact: true }
}
