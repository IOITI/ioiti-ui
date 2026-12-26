import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { CircleCheck, CircleDashed, CircleX } from 'lucide-react';
import { useChanged } from '../lib/changed.js';
import { FADES_IN } from '../lib/recipes.js';
import { cn } from '../lib/utils.js';
import { DrawnCheck } from './DrawnCheck.js';
import { useLinkComponent } from './link-context.js';
import { Room } from './Room.js';
const LOOK = {
    pass: { icon: CircleCheck, className: 'text-positive', said: 'Passed' },
    fail: { icon: CircleX, className: 'text-negative', said: 'Failed' },
    open: { icon: CircleDashed, className: 'text-muted-foreground', said: 'Not checked' },
};
/** A check's outcome as an icon, named for a screen reader unless what it stands beside says it already. */
export function CheckIcon({ state, named = true }) {
    const Icon = LOOK[state].icon;
    const changed = useChanged(state);
    // It passes in front of the reader: its check is drawn; any other change fades in.
    if (changed && state === 'pass') {
        const look = cn('mt-0.5 size-4 shrink-0', LOOK[state].className);
        return named ? (_jsx("span", { role: "img", "aria-label": LOOK[state].said, className: "inline-flex shrink-0", children: _jsx(DrawnCheck, { round: true, className: look }) })) : (_jsx(DrawnCheck, { round: true, className: look }));
    }
    return (_jsx(Icon, { className: cn('mt-0.5 size-4 shrink-0', changed && FADES_IN, LOOK[state].className), "aria-label": named ? LOOK[state].said : undefined, "aria-hidden": named ? undefined : true }, state));
}
/**
 * Checks and what each found, an icon telling passed, failed and open apart (and
 * named for a screen reader). A check with an address leads to what says more of it.
 */
export function CheckList({ checks, label, hrefOf, className }) {
    const Link = useLinkComponent();
    return (_jsx(Room, { as: "ul", className: cn('grid gap-x-6 gap-y-2.5 text-sm', className), "aria-label": label, children: checks.map((check) => {
            const href = hrefOf?.(check) ?? null;
            return (_jsxs("li", { className: "flex items-start gap-2", children: [_jsx(CheckIcon, { state: check.state }), _jsxs("div", { className: "min-w-0", children: [href ? (_jsx(Link, { href: href, className: "font-medium underline-offset-4 hover:underline", children: check.label })) : (_jsx("span", { className: "font-medium", children: check.label })), _jsx("p", { className: "text-xs text-muted-foreground", children: check.detail })] })] }, check.id));
        }) }));
}
