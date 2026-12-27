/** The side what is shown is on, beside what it replaces: after it (1), before it (-1), neither (0). */
export type Way = -1 | 0 | 1;
/** Which way one goes to *of* from the one shown before it, in *order*: neither at first, nor from or to one it does not hold. */
export declare function useWay<T>(of: T, order: readonly T[]): Way;
