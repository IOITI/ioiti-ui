/** What the shell keeps of a visit to a page, for as long as it is open. */
export interface Visit {
    /** How far down the page was scrolled. */
    top: number;
    /** The link it was left by, its whole address. */
    link?: string;
}
/**
 * Brings *main*, which *scroller* scrolls, back to what it was at the end of a visit: at once where its content is there
 * already, as it comes otherwise, 3 s at most and until the reader scrolls, presses or types. The row of the link it was
 * left by is marked for a moment, and the link takes the focus where nothing has it. Gives what stops it.
 */
export declare function returnTo(main: HTMLElement, scroller: HTMLElement, { top, link }: Visit): () => void;
