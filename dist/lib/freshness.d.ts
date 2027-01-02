/**
 * What is said of a page's figures: `live`, their answers come; `late`, two of them did not; `cut`, six did not, or what
 * gives them failed or closed; `waiting`, nothing is claimed yet (no first answer, or an old one while the next is asked
 * for).
 */
export type FreshnessState = 'waiting' | 'live' | 'late' | 'cut';
/** After how many answers missed a page's figures are late, then cut off. */
export declare const LATE_AFTER = 2;
export declare const CUT_AFTER = 6;
/** What is known of the answers a page waits for, its moments in milliseconds. */
export interface Answers {
    /** When the last one came; null before the first. */
    at: number | null;
    /** How often one is expected; none where they come at no pace of their own (a stream that speaks when it has something to say). */
    every?: number;
    /** What gives them failed, closed, or cannot be reached (no network). */
    failed?: boolean;
    /** Since when they are waited for: the page opened, its tab shown again. An old answer shown meanwhile is late for nobody. */
    since: number;
    now: number;
}
export declare function freshnessOf({ at, every, failed, since, now }: Answers): FreshnessState;
