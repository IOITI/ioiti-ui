interface LiveDotProps {
    /** What changes with each answer: its moment, a count. A ring leaves the dot once as it does. */
    beat: number | string | null;
    /** No ring leaves it: nothing answers, or the page is paused. */
    still?: boolean;
    /** Its colour, a text's (`text-positive`). */
    className?: string;
}
/**
 * The dot beside "Live": it beats once for each answer, where a dot that pulses for ever would say the same of a server
 * that stopped. Hidden from screen readers: a word says it beside it. Not one of the package's exports.
 */
export declare function LiveDot({ beat, still, className }: LiveDotProps): import("react").JSX.Element;
export {};
