import type { ReactNode } from 'react';
import type { GoodWhen } from '../lib/change.js';
import type { MeterPart } from './meter-parts.js';
import type { MeterTone } from './meter-tones.js';
interface KpiTileBaseProps {
    label: string;
    /** The figure. Proportional digits: tabular ones look loose at this size. */
    value: ReactNode;
    /** One line of context under the figure (the limit, the period...). */
    hint?: ReactNode;
    /**
     * The figure's change, signed and in the tone of what it means: a percentage by default, as the provider's locale
     * writes one (`2.5` is "+2.5%"; "+2,5 %" in French), what `changeFormat` writes otherwise. What it is compared with
     * is said once, by KpiGrid's `period`, or by `hint`.
     */
    change?: number;
    /** Which way is good news: `down` for a cost, a latency, a churn. Up by default. */
    goodWhen?: GoodWhen;
    /** Writes the change, signed (`(n) => formatMoney(n, 'EUR', true)`, `useFormat()`'s for the provider's locale). */
    changeFormat?: (change: number) => string;
    /** The tile that leads a row: two columns wide, its chart beside the figure from a tablet up. */
    lead?: boolean;
    /**
     * The digits that changed move, up as the figure rises and down as it falls, its change's with them: where `value` is a
     * text or a number, or a `SignedValue`. By itself in a `QueryState` that says how often it asks (`every`), `false` for a
     * figure drawn at once there too. Once a tab hidden for a minute or more is come back to, the figure says by how much it
     * changed meanwhile, for a few seconds, in place of the line under it.
     */
    animate?: boolean;
    /**
     * The figure is old: what sends it stopped. It is muted, its change with it, and a screen reader hears that it is stale.
     * By itself in a `QueryState` that says how often it asks (`every`).
     */
    stale?: boolean;
    /** A meter or a sparkline. */
    children?: ReactNode;
    className?: string;
}
/**
 * What a tile that needs attention is, in the two tones of a status (StatusTone) that ask for it: `warning`, to watch (near
 * a limit); `danger`, to deal with (past it, failing).
 */
type KpiTileTone = 'warning' | 'danger';
/** A tile that needs attention: a faint tint of its tone, and always its word, never the colour alone. */
type KpiTileToneProps = {
    tone?: undefined;
    toneLabel?: undefined;
} | {
    /** `warning`, to watch; `danger`, to deal with. */
    tone: KpiTileTone;
    /** What the tone says, in a word or two: "Near the limit", "Failing". */
    toneLabel: string;
};
export type KpiTileProps = KpiTileBaseProps & KpiTileToneProps;
export declare function KpiTile({ label, value, hint, change, goodWhen, changeFormat, lead, animate, stale: givenStale, tone, toneLabel, children, className, }: KpiTileProps): import("react").JSX.Element;
/** The props of `Meter`. */
export interface MeterProps {
    /** 0 to 1. */
    ratio: number;
    tone?: MeterTone;
    label: string;
    /** What the two ends of the bar stand for, written under it. */
    scale?: [string, string];
    /**
     * What fills it, part by part, in their order: the first four in the compare colours, those after them one grey
     * segment. They share the fill (`ratio`) in proportion to their own ratios; the tone then tints the track alone.
     */
    parts?: MeterPart[];
}
interface MeterBarProps {
    ratio: number;
    tone: MeterTone;
    /** Its name; or the elements that name it (`labelledBy`, their ids). */
    label?: string;
    labelledBy?: string;
    parts?: readonly MeterPart[];
    /** How many of the parts take a compare colour, four at most: fewer where the last is what the others leave. */
    coloured?: number;
    /** The parts set apart, by their index among the parts: the segments that draw none of them fade. */
    active?: readonly number[] | null;
    /** Told of the parts a segment draws while the pointer is on it, and of none once it leaves. */
    onHover?: (parts: number[] | null) => void;
    /** Its track's own classes (a height). */
    className?: string;
}
/**
 * The bar of a meter, its fill or its parts: Meter's, and ContextMeter's, which sets a part apart. Not one of the
 * package's exports.
 */
export declare function MeterBar({ ratio, tone, label, labelledBy, parts, coloured, active, onHover, className }: MeterBarProps): import("react").JSX.Element;
/** A single ratio against a limit; or what fills it, part by part (a window's prompt, tools and conversation). */
export declare function Meter({ ratio, tone, label, scale, parts }: MeterProps): import("react").JSX.Element;
/** The props of `KpiGrid`. */
export interface KpiGridProps {
    /** How many tiles side by side on a wide screen (1280 px; three from 1024 for five or six): four by default. */
    columns?: 2 | 3 | 4 | 5 | 6;
    /**
     * What the tiles' changes are compared with, said once above the row ("Compared with yesterday"), not in
     * every tile; a screen reader hears it with the tiles.
     */
    period?: ReactNode;
    /** The grid's own classes. */
    className?: string;
    children: ReactNode;
}
/**
 * Tiles side by side: two on a phone, four (or the columns asked) from a wide screen (1280 px) up. A lead
 * tile takes two of them, a whole row on a phone. Under glass, each of four tiles in a row has its glow
 * from another corner (glass.css).
 */
export declare function KpiGrid({ columns, period, className, children }: KpiGridProps): import("react").JSX.Element;
export {};
