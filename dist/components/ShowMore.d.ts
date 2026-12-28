import type { ReactNode } from 'react';
/** The props of `ShowMore`. */
export interface ShowMoreProps {
    /** How many of them are shown. */
    shown: number;
    /** How many there are. */
    total: number;
    /** Shows them all: its button, while some are left out. */
    onShowAll?: () => void;
    /** Shows the first ones alone again: its button, once all are shown. */
    onShowFewer?: () => void;
    /** The page's own words for what is shown, in place of "30 of 412 shown." ("The newest 30 of 412 days."). */
    children?: ReactNode;
    /** The id of the list or the table it shows more of, which its button is then said to control. */
    controls?: string;
    /** The classes of its line. */
    className?: string;
}
/**
 * Under a list or a table that is cut short: how many are shown of how many, and a button for the others. A list cut
 * without a word reads as all there is. It draws nothing where all are shown and there is no going back to fewer.
 */
export declare function ShowMore({ shown, total, onShowAll, onShowFewer, children, controls, className }: ShowMoreProps): import("react").JSX.Element | null;
