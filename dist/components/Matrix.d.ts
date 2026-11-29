import type { ReactNode } from 'react';
/** A row or a column of a matrix: what it is called, and the id its figures are asked by. */
export interface MatrixAxisValue {
    id: string;
    label: string;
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
    /** The cell set apart by a ring, and the word that says why. */
    marked?: MatrixMark;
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
 * apart says why in a word. Its cells are buttons or links where they do or lead to something. It scrolls sideways
 * in its own frame, as a table does. Where the pattern matters more than each figure (days of a year, hours of a
 * week), an ActivityHeatmap.
 */
export declare function Matrix({ rows, columns, value, format, scale, corner, marked, onCellPress, cellHref, pending, className, ...named }: MatrixProps): import("react").JSX.Element;
