import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Loader2 } from 'lucide-react';
import { FADES_IN, RESHAPES } from '../lib/recipes.js';
import { cn } from '../lib/utils.js';
import { useLinkComponent } from './link-context.js';
import { Reshape } from './Reshape.js';
import { useOwnKey } from './shortcut-registry.js';
import { Button, BUTTON_LABEL_CLASS, buttonClassName, buttonIconClassName } from './ui/button.js';
/**
 * What leads to another page, drawn as a button: a link, so that it can be opened in another tab
 * (a right click, a middle click, ⌘ or Ctrl and a click) as well as followed. Drawn by the
 * application's link (LinkProvider), or by a plain `<a>` for a page the server answers (`reloadDocument`).
 */
export function ButtonLink({ href, reloadDocument = false, variant = 'primary', size = 'md', pending = false, leftIcon, rightIcon, shortcut, className, children, onClick, ref, ...props }) {
    const Link = useLinkComponent(reloadDocument ? 'a' : undefined);
    const link = useOwnKey(href ? shortcut : undefined, ref, href ? Link : null);
    if (!href) {
        return (_jsx(Button, { variant: variant, size: size, pending: pending, leftIcon: leftIcon, rightIcon: rightIcon, shortcut: shortcut, className: className, disabled: true, children: children }));
    }
    return (_jsx(Link, { ref: link, href: href, className: buttonClassName({
            variant,
            size,
            // On its way, it looks as a pending Button does (DISABLED's half), and gives no more under a press.
            className: cn('transition', RESHAPES, pending ? 'cursor-not-allowed opacity-50' : 'motion-safe:active:scale-[0.97]', className),
        }), "aria-busy": pending || undefined, "aria-disabled": pending || undefined, 
        // On its way already: once is enough.
        onClick: pending ? (event) => event.preventDefault() : onClick, ...props, children: _jsxs(Reshape, { of: pending ? 'pending' : 'rest', children: [pending ? (_jsx("span", { className: cn(buttonIconClassName(size), FADES_IN), children: _jsx(Loader2, { className: "motion-safe:animate-spin", "aria-hidden": true }) })) : (leftIcon && _jsx("span", { className: buttonIconClassName(size), children: leftIcon })), children && _jsx("span", { className: BUTTON_LABEL_CLASS, children: children }), !pending && rightIcon && _jsx("span", { className: buttonIconClassName(size), children: rightIcon })] }) }));
}
