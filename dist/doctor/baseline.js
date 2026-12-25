/** What is counted today against what the baseline holds: what is above it, and what is below. */
export function compare(today, baseline) {
    const above = [];
    const below = [];
    const rules = [...new Set([...Object.keys(today), ...Object.keys(baseline)])].sort();
    for (const rule of rules) {
        const files = [...new Set([...Object.keys(today[rule] ?? {}), ...Object.keys(baseline[rule] ?? {})])].sort();
        for (const file of files) {
            const count = today[rule]?.[file] ?? 0;
            const kept = baseline[rule]?.[file] ?? 0;
            if (count > kept)
                above.push({ rule, file, count, kept });
            else if (count < kept)
                below.push({ rule, file, count, kept });
        }
    }
    return { above, below };
}
/** The baseline brought down to today's counts, never up: what went is taken off, what came stays refused. */
export function shrunk(today, baseline) {
    const next = {};
    for (const rule of Object.keys(baseline).sort()) {
        for (const file of Object.keys(baseline[rule] ?? {}).sort()) {
            const count = Math.min(today[rule]?.[file] ?? 0, baseline[rule]?.[file] ?? 0);
            if (count > 0)
                (next[rule] ??= {})[file] = count;
        }
    }
    return next;
}
/** Counts in the order a file keeps them: rules, then files, by name. */
export function ordered(counts) {
    const next = {};
    for (const rule of Object.keys(counts).sort()) {
        for (const file of Object.keys(counts[rule] ?? {}).sort()) {
            const count = counts[rule]?.[file] ?? 0;
            if (count > 0)
                (next[rule] ??= {})[file] = count;
        }
    }
    return next;
}
