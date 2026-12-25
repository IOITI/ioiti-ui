import type { ReactNode } from 'react';
/** A row or a column of a matrix: what it is called, and the id its figures are asked by. */
export interface MatrixAxisValue {
    id: string;
    label: string;
    /**
     * What its heading draws in place of the label: a link to what it is, a badge, a second line. The label stays
     * what its cells are named by.
     */
    header?: ReactNode;
}
/** A cell of a matrix, by the ids of its row and its column. */
export interface MatrixCellRef {
    row: string;
    column: string;
}
/** The cell a matrix sets apart, and what sets it apart, in a word a screen reader hears too ("Best"). */
export interface MatrixMark {
    row: string;
    column: string;
    label: string;
}
/** How a matrix tints its cells: by sign and size, or from its least figure to its most. */
export type MatrixScale = 'signed' | 'unsigned';
/** The props of `Matrix`. */
export interface MatrixProps {
    /** What it shows, for a screen reader: every matrix is named, by this or by `aria-labelledby`. */
    'aria-label'?: string;
    /** The id of what names it, where a heading on the page does. */
    'aria-labelledby'?: string;
    /** Its rows, in order. */
    rows: readonly MatrixAxisValue[];
    /** Its columns, in order. */
    columns: readonly MatrixAxisValue[];
    /** The figure where a row meets a column, by their ids; nothing where there is none. */
    value: (row: string, column: string) => number | null | undefined;
    /**
     * How a figure is written (a percentage, an amount). Without it, the locale's number: a whole one as it is, any
     * other to two decimals.
     */
    format?: (value: number) => string;
    /**
     * How the cells are tinted. `signed`, the default: what is above zero in the positive colour, what is below in the
     * negative, each by its size against the largest. `unsigned`: one quiet tone, from the least figure to the most.
     */
    scale?: MatrixScale;
    /** What its rows and its columns are, in its corner: "Stop ↓ · Target →". */
    corner?: ReactNode;
    /**
     * A second line under a cell's figure, smaller: what the figure rests on ("5 of 7 up, 7 days"). It is part of the
     * cell's name; a cell with nothing may have one too.
     */
    detail?: (row: string, column: string) => string | undefined;
    /**
     * The cells whose figure rests on too little to be set against the others: written in the muted colour, never
     * tinted, and left out of what the strongest tint stands for. Say why in `detail`: colour is never alone.
     */
    isCellMuted?: (row: string, column: string) => boolean;
    /** The cell set apart by a ring, and the word that says why; several, as a list. */
    marked?: MatrixMark | readonly MatrixMark[];
    /**
     * The cell chosen, where pressing one chooses it (`onCellPress`): its button is said pressed, and marked by a bar along its foot. `null`
     * while none is: each button then says it is not pressed.
     */
    selected?: MatrixCellRef | null;
    /** What a cell means, said on hover, on focus and on a tap: a sentence the cell has no room for. */
    cellHint?: (row: string, column: string) => ReactNode;
    /** What a cell does when it is pressed: each is then a button, named by its row, its column and its figure. */
    onCellPress?: (row: string, column: string) => void;
    /** Where a cell leads: each is then a link, drawn by the application's. `onCellPress` is not read with it. */
    cellHref?: (row: string, column: string) => string | undefined;
    /** An action under way, started from a cell: none can be pressed meanwhile. */
    pending?: boolean;
    /** The classes of the frame it scrolls sideways in. */
    className?: string;
}
/**
 * Values by two dimensions, read exactly: a table whose every cell holds its figure, tinted by it. For a sweep of two
 * settings, a comparison of things by periods. Colour is never alone: the figure is always written, and the cell set
 * apart says why in a word. Its cells are buttons or links where they do or lead to something. A cell may have a second
 * line (what its figure rests on) and a hint, and one that rests on too little is written without a tint. It scrolls
 * sideways in its own frame, as a table does. Where the pattern matters more than each figure (days of a year, hours of
 * a week), an ActivityHeatmap.
 */
export declare function Matrix({ rows, columns, value, format, scale, corner, detail, isCellMuted, marked, selected, cellHint, onCellPress, cellHref, pending, className, ...named }: MatrixProps): import("react").JSX.Element;
