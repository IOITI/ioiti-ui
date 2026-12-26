import type { ReactNode } from 'react';
import type { HealthStatus } from '../lib/health.js';
/** The props of `StatusBadge`. */
export interface StatusBadgeProps {
    /** The state it shows, in its tone and with its word. */
    status: HealthStatus;
    /** Another word for it than the provider's language's. */
    label?: string;
}
/**
 * A state: always a word next to the colour, never the colour alone; the provider's language's ("Up", "Degraded",
 * "Down", "Unknown", "Disabled") unless `label` says another.
 */
export declare function StatusBadge({ status, label }: StatusBadgeProps): import("react").JSX.Element;
/** The props of `SignedValue`. */
export interface SignedValueProps {
    value: number | null | undefined;
    kind: 'money' | 'percent';
    /** For money: the currency's code (EUR by default). */
    currency?: string | null;
    className?: string;
    /**
     * The digits that changed move, up as the value rises and down as it falls: for a figure that changes in front of the user.
     * By itself as the value of a `KpiTile` or of a `KpiStrip` whose own do.
     */
    animate?: boolean;
    /**
     * The figure is old: what sends it stopped (a live result no longer published). It is muted, as `LiveValue`
     * mutes one, its sign telling a gain from a loss still, and a screen reader hears that it is stale. By itself in a
     * `QueryState` that says how often it asks (`every`).
     */
    stale?: boolean;
    /** The word a screen reader hears for a stale figure; the provider's language's by default ("stale"). */
    staleLabel?: string;
}
/**
 * A gain or a loss, a change: signed, so the sign carries the meaning and the colour repeats it. Written as the
 * provider's locale writes an amount or a percentage ("+€12.40"; "+12,40 €" in French).
 */
export declare function SignedValue({ value, kind, currency, className, animate, stale: givenStale, staleLabel: givenStaleLabel, }: SignedValueProps): import("react").JSX.Element;
/**
 * What QueryState reads of a query, by its shape alone: TanStack Query's result is one as it is, and so is any
 * other library's that says the same.
 */
export interface QueryLike<T = unknown> {
    /** Nothing has arrived yet. */
    isPending: boolean;
    /** Why the last fetch failed, or nothing. */
    error: unknown;
    /** What arrived; `undefined` until something did. */
    data: T | undefined;
    /** What is shown is an earlier answer, kept while the one asked for comes (TanStack Query's `placeholderData`). */
    isPlaceholderData?: boolean;
    /** Asks again: offered as "Try again" where the fetch failed. */
    refetch?: () => unknown;
    /** When the last answer came, in milliseconds, 0 before the first: what tells how fresh the data is (`every`, `Freshness`). */
    dataUpdatedAt?: number;
    /** It would ask again and cannot: the browser is offline (TanStack Query waits then, and fails nothing). */
    isPaused?: boolean;
}
/** A tuple of queries, each by the data it holds (QueryState's `queries`). */
export type QueriesOf<T> = {
    readonly [K in keyof T]: QueryLike<T[K]>;
};
/** The props of `QueryState`. */
export interface QueryStateProps<T = unknown> {
    /**
     * The query whose content it shows, read by its shape: nothing yet, failed, refreshing (what is there dimmed while
     * the next answer comes), and its data handed to `children` when they are a function.
     */
    query?: QueryLike<T>;
    /**
     * Several queries shown as one: waiting until each has its data, failed when any failed (the first failure said),
     * dimmed while any is refreshing; their data handed to `children` as a tuple, in their order.
     */
    queries?: QueriesOf<T>;
    /**
     * How often the query is asked again, in milliseconds: its own `refetchInterval` (the longest, for several), `false`
     * while it is not. Once two answers are missing, the figures it holds are muted and said stale by themselves
     * (`SignedValue`, `LiveValue`, `KpiTile`, `KpiStrip`, `StatCard`, `LiveLineChart`, unless their own `stale` says
     * otherwise), and a `Freshness` in it says how old they are. As answers come, the digits that changed move in the tiles,
     * the strips and the headline of a `LiveLineChart` (their `animate`).
     */
    every?: number | false;
    /** Nothing has arrived yet: the skeleton is shown. The state given by hand, where no `query` is. */
    isPending?: boolean;
    /** Why the data could not be had. The state given by hand, where no `query` is. */
    error?: Error | null;
    /** There is data from an earlier fetch: keep showing it and report the failure above it. */
    hasData?: boolean;
    /** What stands in the content's place while nothing has arrived: a block of the page's width by default. */
    skeleton?: ReactNode;
    /** What is shown instead of the content when the data holds nothing (an empty list): the page's words, an EmptyState. */
    empty?: ReactNode;
    /** Whether the data holds nothing, where it is not a list (`{ items: [] }`): `empty` is then shown. */
    isEmpty?: (data: T) => boolean;
    /** What it shows once the data is there. A function is handed the data, never undefined (a tuple for `queries`). */
    children: ReactNode | ((data: T) => ReactNode);
    /**
     * The classes of the box its parts are in: `contents` by default, which lays nothing out. In a column spaced by its
     * children's margins (`space-y-*`), a box of its own, which the column's margin reaches: `flex flex-col gap-6`.
     * Given with the states given by hand, it draws that box around them too.
     */
    className?: string;
}
/**
 * Loading and failure states shared by the pages. Given a query (or several), it reads their states from them and
 * hands their data to its children; or the states are given by hand. A failed refresh never blanks what is on screen,
 * and a query's earlier answer is dimmed (and said busy) while the next comes. What arrives where a skeleton was
 * fades in (animate-reveal); what is there from the start is shown as it is. Its box lays nothing out unless the page
 * gives it classes that do (`className`): what it shows keeps its place among the page's (a column's gaps, a grid's
 * cells). Its failures are said in the provider's language, the error itself as the application says it
 * (IoitiProvider's `describeError`).
 */
export declare function QueryState<const T = unknown>({ query, queries, every, isPending, error: givenError, hasData: givenData, skeleton, empty, isEmpty, children, className, }: QueryStateProps<T>): import("react").JSX.Element;
