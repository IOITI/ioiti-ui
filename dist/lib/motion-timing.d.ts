/**
 * A transition of the motion's tokens that has a length and a curve (`easeSoft`, `easeFast`, `easeExit`), as the browser's
 * own animations take them: milliseconds, and a `cubic-bezier()`.
 */
export declare function timing(transition: object): {
    duration: number;
    easing: string;
};
