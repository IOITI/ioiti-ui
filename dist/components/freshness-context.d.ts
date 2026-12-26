import type { FreshnessState } from '../lib/freshness.js';
import type { QueryLike } from './status.js';
/**
 * What tells how fresh a page's figures are: what it polls (`query` or `queries`, and `every`), or what it listens to
 * (`connected`, `at`).
 */
export interface FreshnessSource {
    /** The query it asks again, read by its shape: TanStack Query's result as it is (its `dataUpdatedAt`). */
    query?: QueryLike;
    /** Several, followed as one: as fresh as the oldest of their answers, failed when any failed or waits for the network. */
    queries?: readonly QueryLike[];
    /**
     * How often an answer is expected, in milliseconds: the query's own `refetchInterval` (the longest, for several), or
     * the pace of a stream that has one. `false` while nothing is asked again: nothing is said then.
     */
    every?: number | false;
    /** When the last answer came, where there is no query: the moment it arrived here, not the one its server wrote on it. */
    at?: Date | number | string | null;
    /** Whether a stream is open (`useEventStream`'s `connected`): one that closes is cut off, one that opens has answered. */
    connected?: boolean;
    /** The state itself, where the application knows it (its server tells it of its own source): nothing is counted then. */
    state?: FreshnessState;
}
/** How fresh what is followed is. */
export interface FreshnessReading {
    /** `live`, `late` (two answers missed), `cut` (six missed, a failure, a stream closed), or `waiting`: nothing claimed yet. */
    state: FreshnessState;
    /** When the last answer came, in milliseconds; null before the first. */
    at: number | null;
    /** Whether the figures it gave are old: late or cut off. */
    stale: boolean;
}
/** What a QueryState that asks again (`every`) tells what it holds. */
export declare const FreshnessContext: import("react").Context<FreshnessReading | null>;
/**
 * Whether what a QueryState holds is of an earlier answer, kept while the one asked for comes: the rows that take the place
 * of a live list's then are what the reader asked for, no news.
 */
export declare const EarlierContext: import("react").Context<boolean>;
/**
 * What a figure is told by what holds it: that it is old, to say itself (`say`), or that it is and has been said (`said`: a
 * tile says it of the figures in it). Apart from the reading, which changes at each answer: a figure is drawn again only as
 * it goes old, or comes back.
 */
export declare const StaleContext: import("react").Context<false | "say" | "said">;
/**
 * Whether what a QueryState holds is asked again and again (`every`), or was: the last answer of a job that ends comes as
 * nothing more is asked. Apart from the reading too, for the same reason.
 */
export declare const AskedAgainContext: import("react").Context<boolean>;
/** Whether the figures that a tile, a strip, a chart's headline hold move as they change, as it says (`useMoves`). */
export declare const MovesContext: import("react").Context<boolean | undefined>;
/** Whether figures move as they change: as what holds them is told (`animate`), else where they are asked again and again. */
export declare function useMoves(own: boolean | undefined): boolean;
/** Whether a figure is old, by its own `stale` first, then by what holds it; and whether it says so to a screen reader. */
export declare function useStale(own: boolean | undefined): {
    stale: boolean;
    says: boolean;
};
/**
 * How fresh what is followed is (`Freshness` draws it): `live` while its answers come, `late` once two of them did not,
 * `cut` after six, a failure, no network or a stream closed. Time spent with the tab hidden is not counted. Without a
 * source, what the QueryState around it tells (its `every`), or null where none does: what an application's own figure
 * mutes itself by.
 */
export declare function useFreshness(source?: FreshnessSource): FreshnessReading | null;
