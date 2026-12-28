import type { ReactNode } from 'react';
import type { GoodWhen } from '../lib/change.js';
/** One figure of a strip: what KpiTile takes. */
export interface KpiStripItem {
    label: string;
    value: ReactNode;
    hint?: ReactNode;
    /** Its change, signed: a percentage by default (`2.5` is "+2.5%"). */
    change?: number;
    goodWhen?: GoodWhen;
    changeFormat?: (change: number) => string;
}
export interface KpiStripProps {
    items: KpiStripItem[];
    /** Its heading. */
    title?: ReactNode;
    /** What the changes are compared with, said once ("Compared with yesterday"). */
    period?: ReactNode;
    /** How many side by side on a wide screen: as many as there are figures, six at most, by default. */
    columns?: 2 | 3 | 4 | 5 | 6;
    /**
     * The digits that changed move, up as a figure rises and down as it falls, as KpiTile's. By itself in a `QueryState` that
     * says how often it asks (`every`), `false` for figures drawn at once there too. Once the tab is come back to, a figure with
     * a line under it (its change, its hint) says there by how much it changed meanwhile, as KpiTile's.
     */
    animate?: boolean;
    /**
     * Its figures are old: what sends them stopped. They are muted, their changes with them, and a screen reader hears that
     * they are stale. By itself in a `QueryState` that says how often it asks (`every`).
     */
    stale?: boolean;
    className?: string;
}
/**
 * Secondary figures in one panel, divided by hairlines: fewer columns on a narrower screen, the hairlines
 * between them however they wrap (each figure draws its left and top ones, the frame cuts those at its
 * edge).
 */
export declare function KpiStrip({ items, title, period, columns, animate, stale: givenStale, className }: KpiStripProps): import("react").JSX.Element;
