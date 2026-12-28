import type { RefObject } from 'react';
import type { StatusTone } from '../lib/tones.js';
/**
 * The one thing a toast leads on to: where its news is dealt with (`href`, a link drawn by the application's,
 * LinkProvider) or what is done about it (`onClick`, a button). Using it closes the toast.
 */
export interface ToastAction {
    /** Its words: where it leads or what it does ("Open the job", "Retry"). */
    label: string;
    /** Where it leads: the toast draws a link. */
    href?: string;
    /** What it does: the toast draws a button (with `href`, it runs as the link is followed). */
    onClick?: () => void;
}
export interface ToastMessage {
    title: string;
    description?: string;
    /**
     * What it says, a StatusTone: `neutral` by default (a plain result), `info`, `success`, `warning`; `danger` for what
     * went wrong, which stays 8 s and is read out at once.
     */
    tone?: StatusTone;
    /** One thing to do from the toast: a link or a button, beside its words. Such a toast stays longer (6 s). */
    action?: ToastAction;
}
export type ShowToast = (message: ToastMessage) => void;
export declare const ToastContext: import("react").Context<ShowToast | null>;
export declare function useToast(): ShowToast;
/**
 * Lifts the toasts above what sits at the bottom of the page (a SaveBar), by its height: each gives its own
 * under its key, 0 once it is gone; the toasts clear the highest.
 */
export declare const ToastInsetContext: import("react").Context<((key: string, inset: number) => void) | null>;
/** Lifts the toasts above *bar* while it is *shown* at the foot of the page, or of the window. */
export declare function useUnderToasts(bar: RefObject<HTMLElement | null>, shown?: boolean): void;
/** Takes what the toasts must not cover, and gives what lets go of it: ToastProvider's. */
export declare const ToastFieldsContext: import("react").Context<((field: HTMLElement) => () => void) | null>;
/**
 * Keeps the toasts off *field*, what is written in and sent, wherever it stands as they show: held to the foot of the page, in
 * a sheet, or higher up, where they stay in their place (`useUnderToasts` is for what is always at the foot, at one height).
 */
export declare function useClearOfToasts(field: RefObject<HTMLElement | null>): void;
/**
 * Whether a toast is drawn in ToastProvider's live regions, there from the start, which say it: it is no live region of
 * its own then (a region in a region is said twice).
 */
export declare const ToastRegionContext: import("react").Context<boolean>;
/** How many toasts wait behind the one shown: drawn as edges behind it, two at most. */
export declare const ToastBehindContext: import("react").Context<number>;
/** A removal that can still be undone, as `useRemoval` offers it. */
export interface UndoOffer {
    title: string;
    description?: string;
    duration: number;
    onUndo: () => void;
    /** Its time is up, its toast is closed, or another one took its place: it is done. */
    onEnd: () => void;
}
/** Shows what offers to undo a removal: ToastProvider's, one at a time. */
export declare const UndoContext: import("react").Context<((offer: UndoOffer) => void) | null>;
