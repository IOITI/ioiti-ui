import type { Transition } from 'framer-motion';
import type { CSSProperties, RefCallback } from 'react';
/**
 * The attributes of an element that follow the drawing, as React names them; `undefined` where it has none. Its `style` is
 * of custom properties only, which what is in it reads.
 */
type Attributes = Record<string, string | number | undefined | CSSProperties>;
export interface GlideOptions<Drawing> {
    /** Whether two drawings are the same: nothing moves then. */
    same: (a: Drawing, b: Drawing) => boolean;
    /** Each step from what is drawn, at rest or on its way, to what it becomes (0 to 1); `null` where that is drawn at once. */
    between: (from: Drawing, to: Drawing) => ((progress: number) => Drawing) | null;
    /** Always drawn at once: motion reduced, or not wanted. */
    still?: boolean;
}
/** Plays the steps of a glide on the page's frames, its first at the first of them, however late that one is. */
export declare function play(step: (progress: number) => void, end: () => void, transition?: Transition): () => void;
/** What a hand that holds a drawing makes of it, wherever it is on its way. */
export type Hand<Drawing> = (drawing: Drawing) => Drawing;
/** Gives an element its attributes, as each drawing has them, under a name of its own. */
export interface Drawn<Drawing> {
    <Of extends Attributes>(name: string, of: (drawing: Drawing) => Of): Of & {
        ref: RefCallback<Element>;
    };
    /** Draws again by hand the elements of these names, which show more than the drawing says: a moment that is played. */
    redraw: (names: readonly string[]) => void;
}
/**
 * Holds a drawing: from now on it is drawn as the hand has it, at rest and on its way, and what React draws meanwhile too.
 * `null` lets it go, to where React has it.
 */
export type Hold<Drawing> = (hand: Hand<Drawing> | null) => void;
/**
 * Draws what glides: `drawn(name, of)` gives an element its attributes, `of` the drawing it is given, under a name of its
 * own in the drawing. `<line {...drawn('zero', (drawing) => ({ y1: y(drawing, 0), y2: y(drawing, 0) }))} />`. Interrupted
 * by newer data, it goes on from where it is. `null` while there is nothing to draw.
 */
export declare function useGlide<Drawing>(drawing: Drawing | null, options: GlideOptions<Drawing>): Drawn<Drawing> & {
    hold: Hold<Drawing>;
};
export {};
