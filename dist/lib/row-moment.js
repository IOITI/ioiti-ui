import { isFocusSeen } from './focus-seen.js';
/** On the group's element. */
export const GROUP_ATTRIBUTE = 'data-chart-group';
export const timeOf = (moment) => (typeof moment === 'number' ? moment : new Date(moment).getTime());
/** What a row says of when it is, in its `data-moment`: nothing where it is no time. */
export function momentText(moment) {
    if (moment === null || moment === undefined)
        return undefined;
    const { from, to } = typeof moment === 'object' && 'from' in moment ? moment : { from: moment, to: moment };
    const [first, last] = [timeOf(from), to === null ? Infinity : timeOf(to)];
    if (!(last >= first))
        return undefined;
    return last === first ? String(first) : `${first} ${last}`;
}
/** When a row is of, as it says it. */
export function momentOf(row) {
    const [from, to = from] = (row.getAttribute('data-moment') ?? '').split(' ').map(Number);
    return { from, to };
}
/** Whether what a row is of has something of the stretch read: its end is the next one's. A moment read is one alone. */
const isOf = (row, read) => (row.from <= read.from ? row.to >= read.from : row.from < read.to);
/** Whether what a row is of is going on at a moment that is played: one of a moment alone, for a while (*stay*). */
const isOn = (row, at, stay) => at >= row.from && (row.to > row.from ? at <= row.to : at < row.from + stay);
/** Has the rows of *box*, a group's element, read with its charts, and lit as they are played. Returns what ends it. */
export function readWithRows(box, store, played) {
    /** The row whose moment is read, the pointer or the focus on it: none once a chart reads another, or lets go. */
    let on = null;
    let touched = false;
    const own = (row) => row.closest(`[${GROUP_ATTRIBUTE}]`) === box;
    const rowOf = (target) => {
        const row = target instanceof Element ? target.closest('[data-moment]') : null;
        return row && own(row) ? row : null;
    };
    const read = (row) => {
        if (row === on)
            return;
        on = row;
        store.set(row ? momentOf(row).from : null);
    };
    /** The group's rows and when each is of, kept while they are read. */
    let known = null;
    const light = () => {
        known ??= [...box.querySelectorAll('[data-moment]')].filter(own).map((row) => ({ row, of: momentOf(row), lit: row.hasAttribute('data-lit') }));
        // What the reader points at goes before what is played.
        const [during, at] = [store.during(), played.read()];
        for (const each of known) {
            const lit = during ? isOf(each.of, during) : at !== null && isOn(each.of, at, played.stay);
            if (lit === each.lit)
                continue;
            each.lit = lit;
            each.row.toggleAttribute('data-lit', lit);
        }
    };
    // While a moment is read, a row may come (another page of the table, a new order), or be another's.
    const isRow = (node) => node instanceof Element && (node.hasAttribute('data-moment') || node.querySelector('[data-moment]') !== null);
    const rows = typeof MutationObserver === 'undefined'
        ? null
        : new MutationObserver((changes) => {
            if (!changes.some((change) => change.type === 'attributes' || [...change.addedNodes].some(isRow)))
                return;
            known = null;
            light();
        });
    let watched = false;
    const told = () => {
        light();
        const reads = store.read() !== null || played.read() !== null;
        if (reads === watched)
            return;
        watched = reads;
        if (reads)
            return rows?.observe(box, { childList: true, subtree: true, attributeFilter: ['data-moment'] });
        rows?.disconnect();
        known = null;
    };
    const readElsewhere = () => {
        if (on && store.read() !== momentOf(on).from)
            on = null;
        told();
    };
    // A finger that scrolls the page goes over rows: it reads the one it taps, until it taps out of the group, as in a chart.
    const over = (event) => {
        if (event.pointerType !== 'touch')
            read(rowOf(event.target));
    };
    const out = (event) => {
        if (event.pointerType !== 'touch')
            read(null);
    };
    const down = (event) => {
        touched = event.pointerType === 'touch';
        if (event.target instanceof Node && !box.contains(event.target))
            read(null);
    };
    const tapped = (event) => {
        const row = touched ? rowOf(event.target) : null;
        if (row)
            read(row);
    };
    // By the keys: a press gives the focus too, under a pointer that already reads the row.
    const focused = ({ target }) => {
        if (target instanceof Element && isFocusSeen(target))
            read(rowOf(target));
    };
    const left = ({ target, relatedTarget }) => {
        if (on && rowOf(target) === on && !rowOf(relatedTarget) && !on.matches(':hover'))
            read(null);
    };
    const ends = [store.subscribe(readElsewhere), played.subscribe(told)];
    const heard = new AbortController();
    const { signal } = heard;
    box.addEventListener('pointerover', over, { signal });
    box.addEventListener('pointerleave', out, { signal });
    box.addEventListener('click', tapped, { signal });
    box.addEventListener('focusin', focused, { signal });
    box.addEventListener('focusout', left, { signal });
    document.addEventListener('pointerdown', down, { signal });
    // A day may stand at a moment already, said before the group listened.
    told();
    return () => {
        for (const end of ends)
            end();
        rows?.disconnect();
        heard.abort();
    };
}
