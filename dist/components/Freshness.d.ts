import type { FreshnessSource } from './freshness-context.js';
/** The props of `Freshness`: what it follows, or nothing in a `QueryState` with `every`, which it then reads. */
export interface FreshnessProps extends FreshnessSource {
    /** What it tells of, where a page has more than one: heard before its state ("Positions: cut off"). */
    label?: string;
    /** The classes of the line its dot and its words are on. */
    className?: string;
}
/**
 * Whether what a page shows is live: a dot that beats once for each answer of its server. Once two answers are missing it
 * is grey and says how old the figures are; after six, a failure, no network or a stream closed, that they are cut off,
 * which a screen reader hears, as it does their return. Time spent with the tab hidden is not counted.
 */
export declare function Freshness({ label, className, ...source }: FreshnessProps): import("react").JSX.Element | null;
