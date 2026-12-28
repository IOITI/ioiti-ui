// How fresh what a page shows is, told by when its last answer came. A page that asks its server again and again looks
// the same whether or not the server still answers: this is what tells them apart, pure (the page's own clock and what it
// follows are in src/components/freshness-context.ts).
/** After how many answers missed a page's figures are late, then cut off. */
export const LATE_AFTER = 2;
export const CUT_AFTER = 6;
export function freshnessOf({ at, every, failed = false, since, now }) {
    if (failed)
        return 'cut';
    if (!every)
        return at === null ? 'waiting' : 'live';
    const waited = (now - Math.max(at ?? since, since)) / every;
    if (waited >= CUT_AFTER)
        return 'cut';
    if (at === null)
        return 'waiting';
    if ((now - at) / every < LATE_AFTER)
        return 'live';
    return waited >= LATE_AFTER ? 'late' : 'waiting';
}
