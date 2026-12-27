import { jsx as _jsx } from "react/jsx-runtime";
import { Unfold } from './Unfold.js';
/**
 * A part of a page shown or folded away by something that stands elsewhere: a button in a row of them, a switch, a choice.
 * What is below makes room for it. What opens it says so with `aria-expanded`. Where its summary is right above what it
 * holds, a `Disclosure` draws both.
 */
export function Fold({ open, children, ...box }) {
    return _jsx(Unfold, { ...box, children: open ? children : null });
}
