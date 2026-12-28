/** A figure as it is drawn, and of which answer it is. */
export interface DrawnFigure {
    text: string;
    /** Of an earlier answer, kept while the one asked for comes. */
    earlier: boolean;
    /** When its answer came; undefined where nothing tells. */
    at: number | null | undefined;
}
/** Told of a tile's figure each time it is drawn, or answered again. */
export declare const DrawnFigureContext: import("react").Context<((figure: DrawnFigure) => void) | null>;
/** What a tile says of its figure once back. */
export interface Moved {
    /** "+€310.20 since 14:02". */
    words: string;
    /** The difference in it: "+€310.20". */
    difference: string;
    way: 1 | -1;
}
/** How long it is said, in milliseconds: the time to read a row of them. */
export declare const SAID_MS = 8000;
/**
 * By how much a tile's figure changed while its tab was hidden, for the time to read it. `drawn` goes to the figure
 * (`DrawnFigureContext`), `point` to the tile's own pointer.
 */
export declare function useSinceSeen(): {
    moved: Moved | null;
    drawn: (figure: DrawnFigure) => void;
    point: (on: boolean) => void;
};
