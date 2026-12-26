/** How a message is drawn on its way: its height, how far it stands from what is before it, its strength. */
type Look = Keyframe;
/** A message on its way, which can be left where it is, to go back from there. */
export interface Unfolding {
    /** Stops it, and gives how it was drawn, for it to go on from. */
    leave: () => Look;
}
/** *box*, just drawn, unfolds: from nothing, or, it was on its way out, *from* where it was left; `null`, it is there at once. */
export declare function unfold(box: HTMLElement, from?: Look): Unfolding | null;
/** *box* folds away, then *gone* is told; `null`, and it may go at once: *gone* is left to who asked. */
export declare function foldAway(box: HTMLElement, gone: () => void): Unfolding | null;
export {};
