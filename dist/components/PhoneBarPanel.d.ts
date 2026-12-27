import type { ReactNode } from 'react';
import type { HeldPanel } from './phone-bar-context.js';
/** The props of `PhoneBarPanel`. */
export interface PhoneBarPanelProps extends HeldPanel {
    open: boolean;
    /** What stands in the bar's row while it is open: its name by default. */
    title?: ReactNode;
    /** Between its title and its close button: what is done with the whole of it (Read all). */
    actions?: ReactNode;
    /** What it holds, drawn while the bar holds it alone. */
    children: () => ReactNode;
}
/**
 * What a control of a phone's bar opens, drawn in the bar (`phone-bar-context.ts`), which is its frame, its close button
 * and its keys: a dialog, the page behind it out of use. What it holds opens beside its own button, as in any dialog. Internal.
 */
export declare function PhoneBarPanel({ open, title, actions, children, ...panel }: PhoneBarPanelProps): import("react").JSX.Element | null;
