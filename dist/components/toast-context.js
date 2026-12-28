import { createContext, useContext, useId, useLayoutEffect } from 'react';
import { footTaken } from '../lib/foot.js';
export const ToastContext = createContext(null);
export function useToast() {
    const context = useContext(ToastContext);
    if (!context)
        throw new Error('useToast must be used inside <ToastProvider>');
    return context;
}
/**
 * Lifts the toasts above what sits at the bottom of the page (a SaveBar), by its height: each gives its own
 * under its key, 0 once it is gone; the toasts clear the highest.
 */
export const ToastInsetContext = createContext(null);
/** Lifts the toasts above *bar* while it is *shown* at the foot of the page, or of the window. */
export function useUnderToasts(bar, shown = true) {
    const lift = useContext(ToastInsetContext);
    const key = useId();
    useLayoutEffect(() => {
        if (!lift)
            return;
        lift(key, shown ? footTaken(bar.current) : 0);
        return () => lift(key, 0);
    }, [lift, key, bar, shown]);
}
/** Takes what the toasts must not cover, and gives what lets go of it: ToastProvider's. */
export const ToastFieldsContext = createContext(null);
/**
 * Keeps the toasts off *field*, what is written in and sent, wherever it stands as they show: held to the foot of the page, in
 * a sheet, or higher up, where they stay in their place (`useUnderToasts` is for what is always at the foot, at one height).
 */
export function useClearOfToasts(field) {
    const keep = useContext(ToastFieldsContext);
    useLayoutEffect(() => (keep && field.current ? keep(field.current) : undefined), [keep, field]);
}
/**
 * Whether a toast is drawn in ToastProvider's live regions, there from the start, which say it: it is no live region of
 * its own then (a region in a region is said twice).
 */
export const ToastRegionContext = createContext(false);
/** How many toasts wait behind the one shown: drawn as edges behind it, two at most. */
export const ToastBehindContext = createContext(0);
/** Shows what offers to undo a removal: ToastProvider's, one at a time. */
export const UndoContext = createContext(null);
