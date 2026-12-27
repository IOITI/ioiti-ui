import type { ChartSpan } from './chart-group.js';
/** What of a window is at a place: an edge, its middle, or none of it; `whole` where it has no side to move to. */
export type WindowPart = 'from' | 'to' | 'middle' | 'beside' | 'whole';
/** How far from an edge it is taken, in pixels: by a mouse, and by a finger, which is wider. */
export declare const REACH: {
    mouse: number;
    touch: number;
};
/**
 * What is at *x* of a window from *from* to *to* in a strip as wide as *end*, in pixels, an edge taken from as far as *reach*.
 * However narrow the window, a third of it is its middle.
 */
export declare function partAt(x: number, from: number, to: number, end: number, reach?: number): WindowPart;
/** What a window stays within: all there is to show, and how short it may be. */
export interface WindowBounds extends ChartSpan {
    least: number;
}
/** A window moved by *by*, by one of its edges or whole. */
export declare function movedBy(window: ChartSpan, part: WindowPart, by: number, { from, to, least }: WindowBounds): ChartSpan;
/** A window drawn from a moment to another, either way. */
export declare function drawnTo(anchor: number, at: number, { from, to, least }: WindowBounds): ChartSpan;
/** The first and the last moment of a window, by their index: the nearest to its edges, never fewer than two of them. */
export declare function momentsOf(times: readonly number[], window: ChartSpan, part: WindowPart): [first: number, last: number];
/**
 * The moments a stretch shows, the first and the last by their index: those in it, and as it is held the one beyond each edge
 * too, whatever is between them. `null` where it shows the whole: none is chosen, or it holds fewer than two.
 */
export declare function momentsShown(times: readonly number[], span: ChartSpan | null, held: boolean): [first: number, last: number] | null;
