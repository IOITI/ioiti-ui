/** How long the digits of a figure move, in milliseconds. */
export declare const DIGITS_MS: number;
/**
 * Moves the digits of a figure that changed, from *from*, the text it had: from below as it rises (*way*, 1), from above as
 * it falls (-1). *host* holds the element of its text, which has the new one already. Gives what ends it before its time;
 * nothing where nothing moves: a figure out of sight, one on several lines, a browser that animates nothing.
 */
export declare function moveDigits(host: HTMLElement, from: string, way: 1 | -1): (() => void) | undefined;
