import type { ReactNode } from 'react';
/** The props of `WorkState`. */
export interface WorkStateProps {
    /** Whether the work is under way: `work` is then what is shown. */
    pending: boolean;
    /** Whether it ended well. Not while it runs, nor once it failed or was stopped. */
    done: boolean;
    /** The work as it runs: its ProgressBar, what it is at, the button that stops it. */
    work: ReactNode;
    /** What it leaves: its result; what went wrong once it failed; what starts it, before it has run. */
    children: ReactNode;
    /** What a screen reader hears as it ends well ("Report ready"); "Finished" by default, in the provider's language. */
    doneText?: string;
    /** The classes of the box its parts are in, the work's and the result's alike: a page's column by default. */
    className?: string;
}
/**
 * Work that ends in front of the reader and leaves something: a run that gives its report, an import its rows. Ended well,
 * the bar of the work fills to its end and a check is drawn, then the box opens to its result, whose blocks come one after
 * the other; the result is in the page from the first moment. Failed or stopped, what it leaves takes the work's place in a
 * fade. Over before it was shown: the result alone, at once. The focus, where it was on a button of the work, goes to what
 * it left.
 */
export declare function WorkState({ pending, done, work, children, doneText, className }: WorkStateProps): import("react").JSX.Element;
