import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { createPortal } from 'react-dom';
import { PhoneBarContext, useHeldPanel } from './phone-bar-context.js';
import { Region } from './Region.js';
/**
 * What a control of a phone's bar opens, drawn in the bar (`phone-bar-context.ts`), which is its frame, its close button
 * and its keys: a dialog, the page behind it out of use. What it holds opens beside its own button, as in any dialog. Internal.
 */
export function PhoneBarPanel({ open, title, actions, children, ...panel }) {
    const place = useHeldPanel(open, panel);
    if (!place)
        return null;
    return (_jsxs(PhoneBarContext, { value: null, children: [place.body && createPortal(_jsx(Region, { children: children() }), place.body), place.row &&
                createPortal(_jsxs(_Fragment, { children: [_jsx("div", { className: "min-w-0 flex-1 truncate pl-3.5 text-sm font-semibold", children: title ?? panel.label }), actions] }), place.row)] }));
}
