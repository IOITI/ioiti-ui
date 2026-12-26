import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils.js';
import { keysOf } from '../lib/room.js';
import { useMessages } from './locale-context.js';
import { Room } from './Room.js';
function Row({ change, numeric }) {
    const words = useMessages().table;
    const added = change.before === undefined || change.before === null;
    const removed = change.after === undefined || change.after === null;
    return (_jsxs("li", { className: "flex flex-wrap items-baseline gap-x-3 gap-y-0.5 py-2", children: [_jsx("span", { className: "min-w-0 text-text-secondary", children: change.label }), _jsxs("span", { className: cn('ml-auto inline-flex flex-wrap items-baseline justify-end gap-x-2', numeric && 'tabular-nums'), children: [added ? (_jsx("span", { className: "text-xs text-muted-foreground", children: words.changeNew })) : (_jsxs("del", { className: "text-muted-foreground decoration-muted-foreground", children: [_jsxs("span", { className: "sr-only", children: [words.changeFrom, " "] }), change.before] })), _jsx(ArrowRight, { "aria-hidden": true, className: "size-3.5 shrink-0 self-center text-muted-foreground" }), removed ? (_jsx("span", { className: "text-muted-foreground", children: words.changeRemoved })) : (_jsxs("ins", { className: "font-medium text-foreground no-underline", children: [_jsxs("span", { className: "sr-only", children: [words.changeTo, " "] }), change.after] }))] }), change.note && _jsx("p", { className: "w-full text-xs text-muted-foreground", children: change.note })] }));
}
/** Changes told by what changes: one made, or taken back, and the others make room for it. */
function Changes({ changes, numeric, label, className }) {
    const keys = keysOf(changes.map((change) => change.label));
    return (_jsx(Room, { as: "ul", "aria-label": label, className: className, children: changes.map((change, index) => (_jsx(Row, { change: change, numeric: numeric }, keys[index]))) }));
}
/**
 * What changes, each from its value before to its value after: a configuration about to be applied, a
 * record edited, a run compared with the last. Screen readers hear "from … to …", in the provider's language.
 */
export function ChangeList({ changes = [], groups, label, numeric = false, className }) {
    if (groups) {
        return (_jsx("div", { "aria-label": label, role: label ? 'group' : undefined, className: cn('flex flex-col gap-4 text-sm', className), children: groups.map((group, index) => (_jsxs("section", { children: [_jsx("h4", { className: "mb-1 text-xs font-medium text-text-secondary", children: group.title }), _jsx(Changes, { changes: group.changes, numeric: numeric, className: "divide-y divide-border/40" })] }, index))) }));
    }
    return (_jsx(Changes, { changes: changes, numeric: numeric, label: label, className: cn('divide-y divide-border/40 text-sm', className) }));
}
