'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils.js';
import { motionEntrances } from '../../lib/motion-recipes.js';
import { CLOSE_MD, DIALOG, SCRIM } from '../../lib/recipes.js';
import { RoomContext } from '../../lib/room-to-spare.js';
import { holdPage } from '../../lib/still-page.js';
// ioiti-ui: held by its caller or by itself, as every layer (useControllableState).
import { useControllableState } from '../../lib/controllable.js';
// ioiti-ui: the focus kept as every layer over the page keeps it; a dialog without a name said to its developer.
import { devWarn } from '../../lib/dev.js';
import { useFocusScope } from '../../lib/focus-scope.js';
import { useGlidingHeight } from '../../lib/gliding-height.js';
// ioiti-ui: its close button named in the provider's language.
import { useMessages } from '../locale-context.js';
// ioiti-ui: its parts (Section) are h3s, under its title.
import { IN_A_DIALOG, SectionContext } from '../section-context.js';
// ioiti-ui: what comes in it later has room made for it (Alert).
import { Region } from '../Region.js';
const sizeMap = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-2xl',
    full: 'max-w-[110rem]',
};
/**
 * Dialog — Content has a tiny scale + settle instead of a generic fade.
 *
 * ioiti-ui: EasyUI's SettleModal, named after its role.
 *
 * ioiti-ui: one calm entrance, a dialog's in the look shown (motion-recipes.ts):
 * flat, the panel grows from what opened it. Without EasyUI's overshoot
 * (0.94 -> 1.02 -> 1), and its content with it rather than a layer after it.
 * It leaves quicker than it came (easeExit).
 *
 * ioiti-ui: rendered in document.body, so that it takes nothing from the element
 * that opens it (a table cell passes its alignment and wrapping on to what is
 * inside it). Keyboard focus moves into the dialog when it opens, stays in it,
 * and goes back to where it was when it closes.
 */
export const Dialog = ({ open: openProp, defaultOpen = false, onOpenChange, onClose: onClosed, title, description, children, footer, showCloseButton = true, closeOnBackdrop = true, size = 'md', className, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy, }) => {
    // ioiti-ui: open, held by the page or by the dialog (useControllableState); what closes it tells `onOpenChange` and
    // `onClose`. `showCloseButton`, as every layer names it, where EasyUI's said `hideCloseButton` the other way round.
    const [open, setOpen] = useControllableState(openProp, defaultOpen, onOpenChange);
    const onClose = () => {
        setOpen(false);
        onClosed?.();
    };
    const titleId = useId();
    const words = useMessages().dialog;
    const dialogRef = useRef(null);
    // ioiti-ui: the dialog grows from what opened it: the middle of the control the focus is on when it
    // opens (the effect below moves it into the dialog), as the panel's transform origin; from its centre
    // when nothing did.
    const panelRef = useRef(null);
    // ioiti-ui: it glides to the height of what it holds as that changes (an answer that comes, a part shown on demand),
    // where it jumped; cut at its edge meanwhile, without a scrollbar, its buttons going with that edge.
    const contentRef = useRef(null);
    const footerRef = useRef(null);
    useGlidingHeight(panelRef, contentRef, { on: open, foot: footerRef });
    const [origin, setOrigin] = useState(undefined);
    useLayoutEffect(() => {
        if (!open)
            return;
        const opener = document.activeElement;
        const panel = panelRef.current;
        if (!panel || !(opener instanceof HTMLElement) || opener === document.body) {
            setOrigin(undefined);
            return;
        }
        // Its place on the screen, which a transform does not move (the layer is the whole window).
        const from = opener.getBoundingClientRect();
        setOrigin(`${from.left + from.width / 2 - panel.offsetLeft}px ${from.top + from.height / 2 - panel.offsetTop}px`);
    }, [open]);
    // Callers pass a new function at every render: read through a ref, so that
    // the effect below runs when the dialog opens and closes, not at each render.
    const onCloseRef = useRef(onClose);
    useEffect(() => {
        onCloseRef.current = onClose;
    });
    // ioiti-ui: the focus as every layer over the page keeps it (useFocusScope): moved in, kept in by Tab, given back to
    // what opened it, the latest layer opened keeping it (what floats beside a control in it keeps its own keys). It goes
    // to the dialog itself, not a control in it: Enter does nothing until the user has moved to the control they mean.
    useFocusScope(dialogRef, {
        active: open,
        initialFocus: () => dialogRef.current,
        onEscape: () => onCloseRef.current(),
    });
    useEffect(() => {
        // ioiti-ui: held by all that is over it, let go of with the last (still-page.ts).
        if (open)
            return holdPage();
    }, [open]);
    // ioiti-ui: a dialog without a name said to its developer, once (in development only).
    const unnamed = !title && !ariaLabel && !ariaLabelledBy;
    useEffect(() => {
        if (open && unnamed)
            devWarn('dialog-unnamed');
    }, [open, unnamed]);
    // ioiti-ui: nothing is open on a server, which draws no portal.
    if (typeof document === 'undefined')
        return null;
    return createPortal(_jsx(AnimatePresence, { children: open && (_jsxs("div", { ref: dialogRef, tabIndex: -1, 
            // ioiti-ui: kept above the page while a page changes, as every layer over it (over-page, motion.css).
            className: "fixed inset-0 z-50 flex items-center justify-center p-4 text-left outline-none over-page", "aria-labelledby": ariaLabelledBy ?? (title ? titleId : undefined), "aria-label": ariaLabel, "aria-describedby": description ? `${titleId}-description` : undefined, role: "dialog", "aria-modal": "true", children: [_jsx(motion.div, { className: cn('absolute inset-0', SCRIM), ...motionEntrances.scrim(), onClick: () => closeOnBackdrop && onClose() }), _jsxs(motion.div, { ref: panelRef, ...motionEntrances.dialog(), style: { transformOrigin: origin }, className: cn(
                    // ioiti-ui: no taller than the screen; what does not fit scrolls inside it (a phone, a long form).
                    DIALOG, 'relative w-full max-h-[calc(100dvh-2rem)] overflow-y-auto data-gliding:overflow-y-hidden p-6 sm:p-8 focus:outline-none', sizeMap[size], className), children: [showCloseButton && (_jsx("button", { type: "button", "aria-label": words.close, onClick: onClose, className: cn(CLOSE_MD, 'absolute top-3 right-3 focus-ring'), children: _jsx(X, {}) })), _jsxs("div", { ref: contentRef, children: [title && (_jsx("h2", { id: titleId, className: "text-lg sm:text-xl font-semibold tracking-tight text-foreground text-balance pr-8", children: title })), description && (_jsx("p", { id: `${titleId}-description`, className: "text-sm text-muted-foreground mt-1.5 leading-relaxed text-pretty", children: description })), children && (_jsx("div", { className: "mt-5", children: _jsx(SectionContext.Provider, { value: IN_A_DIALOG, children: _jsx(RoomContext, { value: null, children: _jsx(Region, { children: children }) }) }) })), footer && _jsx("div", { ref: footerRef, className: "relative mt-6 flex justify-end gap-2", children: footer })] })] })] })) }), document.body);
};
