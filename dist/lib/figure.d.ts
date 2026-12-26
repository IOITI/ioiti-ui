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
