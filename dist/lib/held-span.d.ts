import type { Transition } from 'framer-motion';
import type { GlidingChart } from './chart-glide.js';
import type { ChartSpan } from './chart-group.js';
import type { Source } from './source.js';
export interface HeldSpan {
    /** Where it is seen. */
    at: ChartSpan;
    /** Where it goes: there already, but on the way it was sent on. */
    to: ChartSpan;
}
/** The stretch held: `null` while none is, and the charts are as React draws them. */
export interface HeldStore extends Source<HeldSpan | null> {
    /**
     * Where it goes, for one chart that renders: told a few times a second, each in its turn, for no two of them to render in
     * the same frame; all of them at once as it ends.
     */
    turn: () => Source<ChartSpan | null>;
    /** Tells all of them now. */
    tell: () => void;
    /** Put there by hand: at the next frame, but for what is left of a way it was sent on. */
    move: (to: ChartSpan) => void;
    /** Sent there from where it is seen; at once without a way. */
    send: (to: ChartSpan, from: ChartSpan, way: Transition | null) => void;
    /** Let go of, there: the page has the time to take it as its own, then the charts are React's again. */
    letGo: (to: ChartSpan, from: ChartSpan, way: Transition | null) => void;
    /** Given up, at once. */
    drop: () => void;
}
export declare function createHeld(): HeldStore;
/** Where the stretch held goes, told a few times a second: `null` while none is. */
export declare function useHeldTo(held: HeldStore | null): ChartSpan | null;
/** Has a chart drawn as the hand has it, for as long as the stretch it shows is held. */
export declare function useHeldChart(held: HeldStore | null, { hold }: GlidingChart): void;
