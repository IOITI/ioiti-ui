import type { MessageKit } from '../../lib/messages.js';
/** CandlestickChart (ioiti-ui/candles): its name, its readout, what it says of a bar read, its table. */
export declare const candles: {
    /** "Candlestick chart": its name for a screen reader, where it is given none. */
    chartName: string;
    /** "Open": a bar's first price, in its table and what is said of it. */
    open: string;
    /** "High": a bar's highest price. */
    high: string;
    /** "Low": a bar's lowest price. */
    low: string;
    /** "Close": a bar's last price. */
    close: string;
    /** "O": the open, in the readout's figures, short (a screen reader hears the word). */
    openShort: string;
    /** "H": the high, short. */
    highShort: string;
    /** "L": the low, short. */
    lowShort: string;
    /** "C": the close, short. */
    closeShort: string;
    /** "Volume": what traded in a bar, where it is given no word of its own (`volumeLabel`). */
    volume: string;
    /** "Change": the close against the close before, in the table. */
    change: string;
    /** "Time": the column of the bars' moments, in the table. */
    time: string;
    /** "Last bar": the readout's figures where no bar is read, those of the last. */
    lastBar: string;
    /** "Bar": the readout's figures of the bar read, under the pointer or reached by the keys. */
    bar: string;
    /** "No bar": the readout's label over a gap, in place of "Bar": the moment read has none. */
    noBar: string;
    /** "No bars to show.": what the chart says where it has none. */
    noBars: string;
    /** "Period": the name of the choices of a period above the chart (`ranges`). */
    period: string;
    /** "unchanged": a close equal to the close before, said of a bar read. */
    unchanged: string;
    /** "up 0.32%", "down 0.32%": a bar's change since the close before, said of a bar read. */
    changeSaid: ({ direction, change }: {
        direction: "up" | "down";
        change: string;
    }) => string;
    /**
     * "21 Dec, 16:45: open 1.234, high 1.240, low 1.230, close 1.238, up 0.32%": what a screen reader hears of the bar the
     * keys reach; the first bar has no change to say.
     */
    barSaid: ({ time, open, high, low, close, change }: {
        time: string;
        open: string;
        high: string;
        low: string;
        close: string;
        change?: string;
    }) => string;
    /** "No bar here.": what is said where the keys reach no bar (the chart holds none). */
    noBarSaid: string;
    /**
     * "Arrows go from bar to bar, plus and minus zoom": what the plot's keys do, said when it takes the focus (its
     * description).
     */
    keysHint: string;
    /** "Gold: the bars in view": the caption of its table, after its name. */
    tableCaption: (name: string) => string;
    /** "Gold: the last 100 of the 412 bars in view": the caption of a table cut short; the arrows reach every bar. */
    tableCapped: ({ name, shown, total }: {
        name: string;
        shown: number;
        total: number;
    }, { number }: MessageKit) => string;
    /** "TradingView": the name of the link the charting library's licence asks for, its logo. */
    attribution: string;
};
