/**
 * A transition of the motion's tokens that has a length and a curve (`easeSoft`, `easeFast`, `easeExit`), as the browser's
 * own animations take them: milliseconds, and a `cubic-bezier()`.
 */
export function timing(transition) {
    const { duration, ease } = transition;
    return { duration: duration * 1000, easing: `cubic-bezier(${ease.join(', ')})` };
}
