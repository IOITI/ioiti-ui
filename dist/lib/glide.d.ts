import type { RefCallback } from 'react';
/** The attributes of an element that follow the drawing, as React names them; `undefined` where it has none. */
type Attributes = Record<string, string | number | undefined>;
export interface GlideOptions<Drawing> {
    /** Whether two drawings are the same: nothing moves then. */
    same: (a: Drawing, b: Drawing) => boolean;
    /** Each step from what is drawn, at rest or on its way, to what it becomes (0 to 1); `null` where that is drawn at once. */
    between: (from: Drawing, to: Drawing) => ((progress: number) => Drawing) | null;
    /** Always drawn at once: motion reduced, or not wanted. */
    still?: boolean;
}
/**
 * Draws what glides: `drawn(name, of)` gives an element its attributes, `of` the drawing it is given, under a name of its
 * own in the drawing. `<line {...drawn('zero', (drawing) => ({ y1: y(drawing, 0), y2: y(drawing, 0) }))} />`. Interrupted
 * by newer data, it goes on from where it is. `null` while there is nothing to draw.
 */
export declare function useGlide<Drawing>(drawing: Drawing | null, options: GlideOptions<Drawing>): <Of extends Attributes>(name: string, of: (drawing: Drawing) => Of) => Of & {
    ref: RefCallback<Element>;
};
export {};
