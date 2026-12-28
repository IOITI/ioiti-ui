/** How a message is drawn on its way: its height, how far it stands from what is before it, its strength. */
type Look = Keyframe;
/** A message on its way, which can be left where it is, to go back from there. */
export interface Unfolding {
    /** Stops it, and gives how it was drawn, for it to go on from. */
    leave: () => Look;
}
/** *box*, just drawn, unfolds: from nothing, or, it was on its way out, *from* where it was left; `null`, it is there at once. */
export declare function unfold(box: HTMLElement, from?: Look): Unfolding | null;
/**
 * *box* folds away, *from* where it was left if it was on its way, then *gone* is told; `null`, and it may go at once: *gone*
 * is left to who asked.
 */
export declare function foldAway(box: HTMLElement, gone: () => void, from?: Look): Unfolding | null;
/**
 * *box* is being taken out of the page by what drew it, which waits for nothing: called while it still is in its place, it is
 * put back there once it is out, unread and out of reach, and folds away. *gone* is told then; at once where nothing folds:
 * one that stays after all (an <Activity> hides it), or whose place went with it, or what stood on its two sides.
 */
export declare function foldBehind(box: HTMLElement, { before, from, gone }: {
    /** What stood right before it, noted earlier: React has taken it out by now, if it goes too. */
    before: Node | null;
    /** How it was drawn where it was left, if it was on its way in. */
    from?: Look;
    gone: () => void;
}): void;
export {};
