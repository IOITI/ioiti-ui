/** The props of `DrawnCheck`. */
export interface DrawnCheckProps {
    /** Its size and its colour (`size-4 text-positive`). */
    className?: string;
    /** How long it waits before it is drawn, in seconds: what holds it, there first. */
    delay?: number;
    /** There at once: what it says was so before it was shown. */
    still?: boolean;
    /** In a ring, as a list of checks draws one. */
    round?: boolean;
}
/**
 * A check drawn as something is done (saved, copied, sent): its short stroke, then its long one, as a hand does, in 320 ms;
 * there at once where motion is reduced. For the eye alone: what it says is in words beside it, or announced.
 */
export declare function DrawnCheck({ className, delay, still, round }: DrawnCheckProps): import("react").JSX.Element;
