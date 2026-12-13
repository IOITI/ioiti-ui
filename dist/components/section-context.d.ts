/**
 * Where a Section stands: the level of its heading, one under the title of what holds it, and whether it is in a
 * frame of small titles (a panel, another section), where its title is a panel's size rather than one step above the
 * text. Given by what holds sections (a sheet, a dialog, a panel, a section); a page's own is the default.
 */
export interface SectionPlace {
    level: 2 | 3 | 4 | 5 | 6;
    compact: boolean;
}
/** Under a sheet's or a dialog's title, an h2. */
export declare const IN_A_LAYER: SectionPlace;
export declare const SectionContext: import("react").Context<SectionPlace>;
/** Where a Section stands. */
export declare function useSectionPlace(): SectionPlace;
/** The place of what is under a heading of this level, in a frame of small titles. */
export declare function under(level: number): SectionPlace;
