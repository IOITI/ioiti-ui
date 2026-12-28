/** A layer among those of its kind. */
export interface Passed {
    /** What it draws, once it does. */
    box: () => HTMLElement | null;
    /** Closes it. */
    close: () => void;
}
export interface Passing {
    /** Whether one is open, or was a moment ago: the next one opens without its delay. */
    warm: () => boolean;
    /** *layer* waits for its delay, to open. */
    awaited: (layer: Passed) => void;
    /** *layer* opens beside *trigger*: the one open goes at once, and where it was is given, for *layer* to come from there. */
    open: (layer: Passed, trigger: DOMRect | undefined) => DOMRect | null;
    /** *layer* has closed. */
    closed: (layer: Passed) => void;
    /** *layer* is no more: it leaves nothing to go on from. */
    forget: (layer: Passed) => void;
    /** What they stand beside goes elsewhere by itself (a panel made large): the one open closes, the one awaited too. */
    leave: () => void;
}
export declare function passing(): Passing;
/** The hints, and the previews of links. */
export declare const hints: Passing;
export declare const previews: Passing;
/** Moves *box*, just placed, from where the one before it was to its own place. */
export declare function comeFrom(box: HTMLElement, from: DOMRect): void;
