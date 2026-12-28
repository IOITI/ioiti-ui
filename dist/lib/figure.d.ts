/** A figure in its parts: what stands before its first digit (a sign, a currency) and after its last (a unit), apart. */
export declare function partsOf(written: string): {
    head: string;
    digits: string[];
    tail: string;
};
/**
 * The way a figure goes from one text to the next: 1 as it rises, -1 as it falls. 0 where neither can be told, or where the
 * two are not the same figure: another unit, other decimals ("999 ms" and "1.2 s"), a text that holds more than a figure.
 * *decimal* is what begins the decimals in the language it is written in.
 */
export declare function wayBetween(from: string, to: string, decimal: string): 1 | -1 | 0;
/** By how much a figure went from one text to another, with what it is written with. */
export interface Difference {
    way: 1 | -1;
    /** How much, without its sign. */
    by: number;
    /** Written as the figure is, without its sign: "€310.20", "3 ms", and "2.1" for a percentage, whose change is in points. */
    written: string;
    /** Whether the figure is a percentage. */
    points: boolean;
}
/**
 * By how much a figure went from one text to the next, where it can be told: the same figure in both, each written as its
 * locale writes that number (*write*, to so many decimals, its thousands grouped or not). `null` otherwise: nothing is said
 * rather than something false.
 */
export declare function differenceBetween(from: string, to: string, decimal: string, write: (value: number, decimals: number, grouped: boolean) => string): Difference | null;
