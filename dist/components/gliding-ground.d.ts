export interface GlidingGroundProps {
    /**
     * The row marked, none and there is no ground. Read once the list is drawn, in the document: a ref to a row that comes
     * after the ground is not set yet. The list is positioned (`relative`), and its rows too, which stand over their ground.
     */
    row: () => HTMLElement | null | undefined;
    /** What the list is made of: `li` in a `ul`. */
    as?: 'div' | 'li';
    /** How far it goes across the list (`inset-x-1`, where that is the rows' own margin). */
    className?: string;
}
export declare function GlidingGround({ row, as, className }: GlidingGroundProps): import("react").JSX.Element | null;
