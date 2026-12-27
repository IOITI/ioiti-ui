import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AnimatePresence, motion } from 'framer-motion';
import { useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { announce } from '../lib/announce.js';
import { footTaken } from '../lib/foot.js';
import { motionEntrances } from '../lib/motion-recipes.js';
import { TOAST } from '../lib/recipes.js';
import { cn } from '../lib/utils.js';
import { useMessages } from './locale-context.js';
import { ToastInsetContext } from './toast-context.js';
import { Button } from './ui/button.js';
import { Unfold } from './Unfold.js';
/** How long the bar says "Saved" before it leaves, in milliseconds. */
const SAVED_MS = 1000;
/**
 * How long after its save ended a bar that closes was saved, in milliseconds: a page may read its data again before it
 * knows that nothing is left to save.
 */
const JUST_ENDED_MS = 1000;
/**
 * What the bar shows, from what the page says: closed as its save ends, or a moment after, what it held is saved.
 * Closed otherwise (a discard, the changes undone by hand) or with an error, it leaves at once: it never says "Saved" of
 * what may not be. `discarding` is for its own Discard, pressed.
 */
function usePhase(open, pending, failed) {
    const [was, setWas] = useState({ open, pending });
    const [phase, setPhase] = useState(open ? 'open' : 'gone');
    const [justEnded, setJustEnded] = useState(false);
    if (was.open !== open || was.pending !== pending) {
        setWas({ open, pending });
        const ends = was.pending && !pending;
        setJustEnded(ends || (justEnded && !pending));
        if (open)
            setPhase('open');
        else if (phase === 'open')
            setPhase(pending ? 'saving' : (ends || justEnded) && !failed ? 'saved' : 'gone');
        else if (phase === 'saving' && ends)
            setPhase(failed ? 'gone' : 'saved');
    }
    useEffect(() => {
        if (!justEnded)
            return;
        const timer = setTimeout(() => setJustEnded(false), JUST_ENDED_MS);
        return () => clearTimeout(timer);
    }, [justEnded]);
    useEffect(() => {
        if (phase !== 'saved')
            return;
        const timer = setTimeout(() => setPhase('gone'), SAVED_MS);
        return () => clearTimeout(timer);
    }, [phase]);
    return { phase, discarding: () => setJustEnded(false) };
}
/** What it holds, kept as it was last drawn live: "0 unsaved changes" is not to be read as it leaves. */
function Held({ live, children }) {
    const [held, setHeld] = useState(children);
    if (live && held !== children)
        setHeld(children);
    return live ? children : held;
}
/**
 * The bar of unsaved changes, at the bottom of the page while there are any: what there is to save, and
 * Discard and Save. It stays in sight as the page scrolls, the toasts rising above it; a screen reader
 * hears it once when it comes, and "Saved" once its save ended (`pending`). With `RouterLeaveGuard`,
 * leaving the page asks first. As Elastic UI's bottom bar does.
 */
export function SaveBar({ open, message: givenMessage, onSave, onDiscard, pending = false, saveDisabled = false, error, saveLabel: givenSaveLabel, discardLabel: givenDiscardLabel, children, label: givenLabel, className, }) {
    // Its words the provider's language's, its own props given over them.
    const words = useMessages().field;
    // A `null` given says nothing, as it did.
    const message = givenMessage === undefined ? words.unsavedChanges : givenMessage;
    const saveLabel = givenSaveLabel ?? words.save;
    const discardLabel = givenDiscardLabel ?? words.discard;
    const label = givenLabel ?? words.unsavedChanges;
    const key = useId();
    const bar = useRef(null);
    const lift = useContext(ToastInsetContext);
    const { phase, discarding } = usePhase(open, pending, Boolean(error));
    const shown = phase !== 'gone';
    // Saved, it is no longer a bar of unsaved changes: neither pressed nor read, its one word said by its button.
    const saved = phase === 'saved';
    const beside = cn('transition-opacity duration-150 ease-exit', saved && 'opacity-0');
    // The toasts clear it while it is there.
    useLayoutEffect(() => {
        if (!lift)
            return;
        lift(key, shown ? footTaken(bar.current) : 0);
        return () => lift(key, 0);
    }, [lift, key, shown]);
    // Said once as it comes, not again at each change counted.
    const said = typeof message === 'string' ? message : label;
    const saidRef = useRef(said);
    useEffect(() => {
        saidRef.current = said;
    });
    useEffect(() => {
        if (open)
            announce(saidRef.current);
    }, [open]);
    return (_jsx(AnimatePresence, { children: shown && (_jsxs(motion.div, { ref: bar, role: "region", "aria-label": label, inert: saved, "aria-hidden": saved || undefined, ...motionEntrances.bar('bottom'), className: cn(
            // A bar that floats over the page: a toast's surface and padding.
            TOAST, 'sticky bottom-4 z-30 mx-auto flex w-full max-w-3xl flex-wrap items-center gap-x-4 gap-y-2 p-4', className), children: [_jsx("div", { className: cn('min-w-0 flex-1 text-sm', beside), children: _jsxs(Held, { live: open, children: [_jsx("p", { className: "font-medium text-foreground", children: message }), _jsx(Unfold, { as: "p", role: "alert", className: "text-xs text-negative", children: error })] }) }), _jsxs("div", { className: "flex shrink-0 items-center gap-2", children: [_jsx("div", { className: cn('flex items-center gap-2 empty:hidden', beside), children: _jsxs(Held, { live: !saved, children: [children, onDiscard && (_jsx(Button, { variant: "ghost", size: "sm", onClick: () => {
                                            discarding();
                                            onDiscard();
                                        }, disabled: pending, children: discardLabel }))] }) }), _jsx(Button, { size: "sm", onClick: onSave, pending: pending, loadingText: words.saving, done: saved, doneText: words.saved, disabled: saveDisabled, children: saveLabel })] })] })) }));
}
