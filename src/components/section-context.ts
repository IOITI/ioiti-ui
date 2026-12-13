import { createContext, useContext } from 'react'

import type { SectionSize } from '../lib/recipes.js'

/**
 * Where a Section stands: the level of its heading, one under the title of what holds it, and its size, which follows
 * what holds it (SECTION_SIZE, src/lib/recipes.ts). Given by what holds sections (a sheet, a dialog, a panel, a
 * section); a page's own is the default.
 */
export interface SectionPlace {
  level: 2 | 3 | 4 | 5 | 6
  size: SectionSize
}

/** On a page: an h2, under the page's h1, whose title is as large as a sheet's. */
const PAGE: SectionPlace = { level: 2, size: 'sheet' }

/** Under a sheet's title, an h2. */
export const IN_A_SHEET: SectionPlace = { level: 3, size: 'sheet' }

/** Under a dialog's title, an h2, smaller than a sheet's. */
export const IN_A_DIALOG: SectionPlace = { level: 3, size: 'dialog' }

export const SectionContext = createContext<SectionPlace>(PAGE)

/** Where a Section stands. */
export function useSectionPlace(): SectionPlace {
  return useContext(SectionContext)
}

/** The size of what a part holds: a step smaller in a sheet or a dialog, what is deeper a panel's title's size. */
export function sizeWithin(size: SectionSize): 'part' | 'panel' {
  return size === 'sheet' || size === 'dialog' ? 'part' : 'panel'
}

/** The place of what is under a heading of this level, at this size. */
export function under(level: number, size: 'part' | 'panel'): SectionPlace {
  return { level: Math.min(level + 1, 6) as SectionPlace['level'], size }
}
