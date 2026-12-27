import type { ComponentProps } from 'react';
import type { RowMoment } from '../lib/row-moment.js';
import type { RemovalState } from './useRemoval.js';
/** The props of `LiveList`: a `<ul>`'s, and the reader's own removals. */
export interface LiveListProps extends ComponentProps<'ul'> {
    /** What `useRemoval` gives: an item that Undo brings back is marked in its place. An item's `key` is its own. */
    removal?: RemovalState;
}
/**
 * A list whose items come and go by themselves, as a page polls its server or hears its events: one that comes is
 * marked for a moment, the others glide to their new place, one that leaves fades first. Its items are its children,
 * each a `LiveListItem` with a `key` of its own (its id, never its place). What was there as it was drawn is no news,
 * nor is another list in its place: the answer to another question (other days), known by the `QueryState` around it, a
 * `key` of its own for each list the page makes itself (a filter), or fewer than half of its items there before.
 */
export declare function LiveList({ removal, ref, className, children, ...props }: LiveListProps): import("react").JSX.Element;
/** The props of `LiveListItem`: a `<li>`'s, and when it is of. */
export interface LiveListItemProps extends ComponentProps<'li'> {
    /**
     * When it is of, for the charts of the `ChartGroup` around it: pointing at the item, or the focus in it, reads that moment
     * in them, and a chart read there lights the item. A moment, or `{ from, to }`, how long it lasted (`to: null`, it still
     * does).
     */
    moment?: RowMoment | null;
}
/**
 * An item of a `LiveList`. Its mark goes 12 px past its text on each side, within the padding of what holds the list; an
 * item with a padding of its own keeps it in (`[--mark-reach:0px]`).
 */
export declare function LiveListItem({ moment, className, ...props }: LiveListItemProps): import("react").JSX.Element;
