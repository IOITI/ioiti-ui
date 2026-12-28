import type { ReactNode } from 'react';
import type { StateItem } from './state-summary.js';
/** The props of `StateSummary`. */
export interface StateSummaryProps {
    /** The states, each while it applies; the quiet ones too (all is well, a fallback), said once it is opened. */
    items: StateItem[];
    /**
     * Its name: the button's, before what it says ("State: Payments down"), and the panel's; the provider's language's by
     * default ("State").
     */
    label?: string;
    /**
     * What it says while nothing stands out and nothing is said quietly (`info`, `neutral`); the provider's language's by
     * default ("All good").
     */
    okLabel?: string;
    /** Under the states, in the panel: a link to the page where they all are. */
    footer?: ReactNode;
    className?: string;
}
/**
 * The states the user must not miss, in one control of the top bar (AppShell's `topBarChips`): the gravest one's
 * words and icon in its tone, "+N" for the others (its icon and how many under 1280px), and a dot while all is well. It opens on every state, the
 * gravest first and the quiet ones after, each a link to where it is dealt with. Where several StateChips would
 * take the top bar's room: one is still a StateChip. In the bar of a phone (`phoneBar`), it opens in the bar, and gives
 * its room up while a page is read unless something stands out.
 */
export declare function StateSummary({ items, label: givenLabel, okLabel: givenOkLabel, footer, className }: StateSummaryProps): import("react").JSX.Element;
