import { jsx as _jsx } from "react/jsx-runtime";
import { useForwardedRef } from '../lib/refs.js';
import { momentText } from '../lib/row-moment.js';
import { cn } from '../lib/utils.js';
import { LiveRow, LiveRows } from './live-rows.js';
/**
 * A list whose items come and go by themselves, as a page polls its server or hears its events: one that comes is
 * marked for a moment, the others glide to their new place, one that leaves fades first. Its items are its children,
 * each a `LiveListItem` with a `key` of its own (its id, never its place). What was there as it was drawn is no news,
 * nor is another list in its place: the answer to another question (other days), known by the `QueryState` around it, a
 * `key` of its own for each list the page makes itself (a filter), or fewer than half of its items there before.
 */
export function LiveList({ removal, ref, className, children, ...props }) {
    const [list, setList] = useForwardedRef(ref);
    return (_jsx("ul", { ref: setList, className: cn('divide-y divide-border/40 text-sm', className), ...props, children: _jsx(LiveRows, { live: true, list: list, removal: removal, children: children }) }));
}
/**
 * An item of a `LiveList`. Its mark goes 12 px past its text on each side, within the padding of what holds the list; an
 * item with a padding of its own keeps it in (`[--mark-reach:0px]`).
 */
export function LiveListItem({ moment, className, ...props }) {
    return (_jsx(LiveRow, { children: _jsx("li", { "data-moment": momentText(moment), className: cn('py-2.5 [--mark-reach:0.75rem]', className), ...props }) }));
}
