type Side = 'width' | 'height';
/** On a box while its size glides, for what it holds to fill it, or to be cut at its edge, meanwhile. */
export declare const GLIDING_ATTRIBUTE = "data-gliding";
/** How wide, or how high, a box is drawn, on its way or at rest, whatever scale a layer around it is at. */
export declare const sizeOf: (box: HTMLElement, side: Side) => number;
/** How a glide is made, beside its box, its side and where it starts. */
export interface GlideOptions {
    /** How long it stays at the size it had, in milliseconds. */
    delay?: number;
    /** For a height: what stands at the box's foot (a dialog's buttons), which goes with its edge rather than being cut by it. */
    foot?: HTMLElement | null;
    /** For a height: the least it was given for a moment, to read what it holds (a field made one line high). */
    least?: number;
    /** For a height that gets less: what puts the views around it back where they were (`viewsAround`), to come up with its edge. */
    views?: (less: number) => void;
}
/**
 * Tells *back* by how much boxes were measured lower than they were, in all, those that glide being at the height they had
 * again; gives what stops it. A box is at its new height to be measured, and the browser moves a view that ended lower up with
 * it, by no more than that: not the reader's doing.
 */
export declare function onMeasured(back: (less: number) => void): () => void;
/**
 * Whether the browser may have taken *frame*'s view up as boxes were measured *less* lower: it is at the foot there was then, or
 * below. Further up, it is the reader's own scroll, or the page's, which the browser tells of in a moment.
 */
export declare const isTakenUp: (frame: Element, less: number) => boolean;
/**
 * Reads how far down the views around *box* are, before the page is shorter for a moment; gives what puts back there those that
 * went up with it, *less* lower at most, or nothing where none is scrolled. At its foot, a view goes up at once, and stays there.
 */
export declare function viewsAround(box: HTMLElement): ((less?: number) => void) | undefined;
/** Leaves a box at the size it has: its glide ended before its time. */
export declare function endGlide(box: HTMLElement): void;
/**
 * How much higher *layer* will be, or lower (less than 0), once what glides in it is at its height: a layer placed by its
 * height goes at once where it will rest, not half-way through.
 */
export declare function heightToCome(layer: HTMLElement): number;
/** Glides a box, just changed, from the size it had (`sizeOf`, read before the change) to the one it has now. */
export declare function glideSize(box: HTMLElement, side: Side, from: number, options?: GlideOptions): void;
export {};
