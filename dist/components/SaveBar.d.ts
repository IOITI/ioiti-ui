import type { ReactNode } from 'react';
/** The props of `SaveBar`. */
export interface SaveBarProps {
    /** Shown while there is something to save. */
    open: boolean;
    /** What there is to save: "3 unsaved changes"; the provider's language's "Unsaved changes" by default. */
    message?: ReactNode;
    onSave: () => void;
    /** Gives up the changes; no Discard button without it. */
    onDiscard?: () => void;
    /**
     * The save is on its way: Save says so, and neither Save nor Discard can be pressed meanwhile. Closed as it ends, the bar
     * says "Saved" for a second before it leaves.
     */
    pending?: boolean;
    /** Save cannot be pressed: what there is to save is not valid yet (say why in `error`). */
    saveDisabled?: boolean;
    /** Why it cannot be saved, or why the last save failed: said at once to a screen reader. */
    error?: ReactNode;
    /** The Save button's words; the provider's language's by default ("Save"). */
    saveLabel?: string;
    /** The Discard button's words; the provider's language's by default ("Discard"). */
    discardLabel?: string;
    /** Other actions, before Discard and Save. */
    children?: ReactNode;
    /** Its name for a screen reader; the provider's language's by default ("Unsaved changes"). */
    label?: string;
    className?: string;
}
/**
 * The bar of unsaved changes, at the bottom of the page while there are any: what there is to save, and
 * Discard and Save. It stays in sight as the page scrolls, the toasts rising above it; a screen reader
 * hears it once when it comes, and "Saved" once its save ended (`pending`). With `RouterLeaveGuard`,
 * leaving the page asks first. As Elastic UI's bottom bar does.
 */
export declare function SaveBar({ open, message: givenMessage, onSave, onDiscard, pending, saveDisabled, error, saveLabel: givenSaveLabel, discardLabel: givenDiscardLabel, children, label: givenLabel, className, }: SaveBarProps): import("react").JSX.Element;
