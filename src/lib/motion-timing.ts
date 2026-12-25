/**
 * A transition of the motion's tokens that has a length and a curve (`easeSoft`, `easeFast`, `easeExit`), as the browser's
 * own animations take them: milliseconds, and a `cubic-bezier()`.
 */
export function timing(transition: object): { duration: number; easing: string } {
  const { duration, ease } = transition as { duration: number; ease: number[] }
  return { duration: duration * 1000, easing: `cubic-bezier(${ease.join(', ')})` }
}
