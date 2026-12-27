import type { RoomProps } from './Room.js';
import type { RemovalState } from './useRemoval.js';
/** The props of `ItemList`: a list's own (`aria-label`, `className`…), and its items. */
export interface ItemListProps extends Omit<RoomProps, 'still'> {
    /** The element it is: a `ul` by default, a `div` where its items are no list items (the rows of a form). */
    as?: RoomProps['as'];
    /** Its items, an element each, with a `key` of its own: its id, never its place. */
    children: RoomProps['children'];
    /** What `useRemoval` gives: an item that Undo brings back is marked in its place. */
    removal?: RemovalState;
}
/**
 * A list the reader adds to and takes from: the rows of a form, tags, files. One that comes fades in as the others make
 * it room, one that goes fades where it was as they close up, and the list glides to its height. It has the items it is
 * given from the first moment; the focus of one that goes is given to the one in its place. It draws nothing of its own:
 * its items and their spacing are the application's.
 */
export declare function ItemList({ as, removal, ref, children, ...rest }: ItemListProps): import("react").JSX.Element;
