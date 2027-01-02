/** The colours a chart draws with, as a canvas takes them: each a value, none a custom property. */
export interface ChartColours {
    /** A scale's figures, a label. */
    text: string;
    /** What recedes: a series with no colour of its own. */
    muted: string;
    /** The lines behind the data, and those of the axes. */
    grid: string;
    axis: string;
    /** One series: the accent's, where the look has one. */
    series: string;
    /** What rose, and what fell: a candle, a bar by its sign. */
    positive: string;
    negative: string;
    /** Things compared, in their order: four, never recycled (a fifth is `muted`). */
    compare: [string, string, string, string];
    /** Gains and losses by size, from the faintest to the strongest. */
    gain: [string, string, string, string];
    loss: [string, string, string, string];
    /** A mark's colour by what it means, as text has it: a moment marked, a level. */
    tones: {
        neutral: string;
        info: string;
        positive: string;
        negative: string;
        warning: string;
    };
}
/**
 * The design's colours as the page has them now: the theme's, the accent's series, the material's tones. Read from the
 * document, for a chart outside React, or once; `useChartColours` reads them again when the look changes. Where no
 * stylesheet says them (a test in jsdom, a server), the design's own values for the theme in force.
 */
export declare function readChartColours(): ChartColours;
/**
 * The design's colours for a chart on a canvas, given again when the theme, the accent or the material changes: the
 * chart applies them where it stands (`chart.applyOptions(…)`), and is not made again, its zoom kept. The same object
 * while the look is the same.
 */
export declare function useChartColours(): ChartColours;
/**
 * A colour made see-through, as a canvas takes it: `withAlpha('#059669', 0.25)` is `rgba(5, 150, 105, 0.25)`. A hex of
 * three or six digits; any other colour is given back as it is.
 */
export declare function withAlpha(colour: string, alpha: number): string;
