import type { ReactNode } from 'react';
/** The props of `EmptyText`. */
export interface EmptyTextProps {
    className?: string;
    /** What it says: "No run yet." */
    children: ReactNode;
}
/** What a list or a panel says when it has nothing to show: one line, centred, quiet. */
export declare function EmptyText({ className, children }: EmptyTextProps): import("react").JSX.Element;
/** The props of `ErrorText`. */
export interface ErrorTextProps {
    className?: string;
    /**
     * Why the action failed: its error as it is (a mutation's `error`), or several (`[save.error, remove.error]`), the
     * first that is there said as the application says it (IoitiProvider's `describeError`). Nothing is shown while
     * there is none.
     */
    error?: unknown;
    /** What went wrong, in the page's own words ("The run could not be stopped."): said instead of the error. */
    children?: ReactNode;
}
/**
 * What went wrong with an action, where it was asked (under its button): read out at once. Given the action's
 * error, it shows only while there is one. What is around it makes room for it as it comes and goes, drawn under a
 * condition of the page's own too. A line of its own that may stand in a paragraph (a `<span>` shown as a block;
 * `className="inline"` for one inside a sentence).
 */
export declare function ErrorText({ className, children, ...given }: ErrorTextProps): import("react").JSX.Element;
