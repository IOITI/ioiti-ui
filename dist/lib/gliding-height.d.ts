import type { RefObject } from 'react';
/** What a box that glides to its height is told. */
export interface GlidingHeightOptions {
    /** What it holds, by a name of its own: another name, and it glides from the height of the one to the other's. */
    of?: unknown;
    /** Not while it is not there. */
    on?: boolean;
    /** What stands at its foot (a dialog's buttons), a `relative` element: it goes with the edge, rather than being cut by it. */
    foot?: RefObject<HTMLElement | null>;
}
/**
 * *box* glides to the height of *held*, the element that gives it its own, each time what it holds changes: another view, a
 * part that comes or goes. It does not lag behind what moves by itself: a part that unfolds in it, a window being resized,
 * are followed as they go. Nothing is drawn again for it. The box cuts what it holds meanwhile (`data-gliding:overflow-…`).
 */
export declare function useGlidingHeight(box: RefObject<HTMLElement | null>, held: RefObject<HTMLElement | null>, { of, on, foot }?: GlidingHeightOptions): void;
/**
 * *layer* glides to its height as what is put in it changes: a layer whose content is the application's own (a popover),
 * where an element around it, for `useGlidingHeight` to read, would change how it is laid out. The same otherwise.
 */
export declare function useGlidingContents(layer: RefObject<HTMLElement | null>, on: boolean): void;
