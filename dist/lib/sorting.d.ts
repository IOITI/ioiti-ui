/** Where an item stands in its list, in pixels from its top. */
export interface Standing {
    top: number;
    height: number;
}
/** *items*, with the one at *from* put at *to*. */
export declare function movedTo<Item>(items: readonly Item[], from: number, to: number): Item[];
/** How far the others move for the room the one at *held* takes: its height, and what is between two items. */
export declare function roomOf(items: readonly Standing[], held: number): number;
/**
 * The place of the one at *held*, drawn at *top*: after each it has gone past the middle of. The same line both ways, so
 * that two of any height never change places back and forth under a still hand.
 */
export declare function placeAt(items: readonly Standing[], held: number, top: number): number;
/** How far each of the others is from its place while the one at *held* would go to *to*. */
export declare function shiftOf(index: number, held: number, to: number, room: number): number;
