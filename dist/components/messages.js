import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from '../lib/utils.js';
import { useDescribeError } from './error-context.js';
import { Unfold } from './Unfold.js';
/** What a list or a panel says when it has nothing to show: one line, centred, quiet. */
export function EmptyText({ className, children }) {
    return _jsx("p", { className: cn('py-6 text-center text-sm text-muted-foreground', className), children: children });
}
/**
 * What went wrong with an action, where it was asked (under its button): read out at once. Given the action's
 * error, it shows only while there is one, what is around it making room for it as it comes and goes. A line of its own
 * that may stand in a paragraph (a `<span>` shown as a block; `className="inline"` for one inside a sentence).
 */
export function ErrorText({ className, children, ...given }) {
    const describe = useDescribeError();
    // Given `error`, even empty: shown only while there is one.
    const watches = Object.hasOwn(given, 'error');
    const errors = Array.isArray(given.error) ? given.error : [given.error];
    const error = errors.find((each) => each != null && each !== '');
    const look = cn('block text-sm text-negative', className);
    const said = children ?? (error === undefined ? null : describe(error));
    if (watches) {
        return (_jsx(Unfold, { as: "span", role: "alert", className: look, children: error !== undefined && said }));
    }
    return (_jsx("span", { role: "alert", className: look, children: said }));
}
