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
}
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
