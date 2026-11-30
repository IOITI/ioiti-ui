import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { PRESSABLE } from '../lib/recipes.js';
import { cn } from '../lib/utils.js';
import { useFormat, useMessages } from './locale-context.js';
/**
 * Under a list or a table that is cut short: how many are shown of how many, and a button for the others. A list cut
 * without a word reads as all there is. It draws nothing where all are shown and there is no going back to fewer.
 */
export function ShowMore({ shown, total, onShowAll, onShowFewer, children, controls, className }) {
    const words = useMessages().table;
    const { formatNumber } = useFormat();
    const all = shown >= total;
    if (all && !onShowFewer)
        return null;
    const press = all ? onShowFewer : onShowAll;
    return (_jsxs("div", { className: cn('flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground', className), children: [_jsx("p", { className: "min-w-0 tabular-nums", children: children ?? (all ? words.shownAll(formatNumber(total)) : words.shownOf({ shown: formatNumber(shown), total: formatNumber(total) })) }), press && (_jsx("button", { type: "button", onClick: press, "aria-expanded": all, "aria-controls": controls, className: cn('rounded-md border border-border bg-surface px-2.5 py-1 text-xs text-foreground transition-colors hover:bg-surface-hover', PRESSABLE), children: all ? words.showFewer : words.showAll(formatNumber(total)) }))] }));
}
