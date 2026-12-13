import type { SectionSize } from '../lib/recipes.js';
/**
 * Where a Section stands: the level of its heading, one under the title of what holds it, and its size, which follows
 * what holds it (SECTION_SIZE, src/lib/recipes.ts). Given by what holds sections (a sheet, a dialog, a panel, a
 * section); a page's own is the default.
 */
export interface SectionPlace {
    level: 2 | 3 | 4 | 5 | 6;
    size: SectionSize;
}
/** Under a sheet's title, an h2. */
export declare const IN_A_SHEET: SectionPlace;
/** Under a dialog's title, an h2, smaller than a sheet's. */
export declare const IN_A_DIALOG: SectionPlace;
export declare const SectionContext: import("react").Context<SectionPlace>;
/** Where a Section stands. */
export declare function useSectionPlace(): SectionPlace;
/** The size of what a part holds: a step smaller in a sheet or a dialog, what is deeper a panel's title's size. */
export declare function sizeWithin(size: SectionSize): 'part' | 'panel';
/** The place of what is under a heading of this level, at this size. */
export declare function under(level: number, size: 'part' | 'panel'): SectionPlace;
