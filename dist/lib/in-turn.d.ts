/** How long after the block before it each one starts, in milliseconds. */
export declare const STEP = 40;
/** The last one that waits its turn: those after it come with it. */
export declare const LAST = 4;
/** Where they come from, in pixels from their place, and how long after now the first one starts, in milliseconds. */
export interface InTurn {
    x?: number;
    y?: number;
    delay?: number;
}
/**
 * The blocks of a page or of a part of it, in its order: what it holds, through what lays nothing out (`display: contents`,
 * a QueryState's box) and through the one box a page puts around everything.
 */
export declare function blocksOf(part: Element): HTMLElement[];
/** The blocks of *part* come one after the other. Where motion is reduced they fade in together, in their place. */
export declare function comeInTurn(part: Element, { x, y, delay }?: InTurn): void;
