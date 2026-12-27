# CandlestickChart

Prices over time, a candle a bar: its open, its high, its low and its close, what traded under it, trades marked, lines over it and a line under it, the last bars as they move. An entry of its own, `ioiti-ui/candles`, drawn by Lightweight Charts, an optional peer the application installs (`npm install lightweight-charts`).

**You provide** `aria-label`, `data` (`[{ t, open, high, low, close, volume?, period? }]`, a moment with no bar `{ t }`), `timeZone` (the market's); `decimals` or `formatPrice`, `showVolume`, `volumeLabel`; `markers` (`[{ t, label, position, shape, tone, price? }]`), `lines` (`[{ key, label, points, kind }]`), `pane` (`{ label, points, markers?, decimals? }`); `live` (`{ current(), subscribe(draw) }`); `ranges` (`[{ value, label, span? }]`) with `range`, `defaultRange`, `onRangeChange`; `view`, `focus`, `pictureRef`, `onRead`, `details(bar)`, `height`, `loading`, `animated`.

```tsx
import { CandlestickChart } from 'ioiti-ui/candles'

<CandlestickChart aria-label="Acme shares, 18 December" data={bars} timeZone="America/New_York"
  markers={[{ t: trade.at, label: 'Bought 40', position: 'below', shape: 'arrowUp', tone: 'success', price: trade.price }]}
  lines={[{ key: 'vwap', label: 'VWAP', kind: 'level', points: vwap }]}
  pane={{ label: 'Index', points: index, decimals: 1 }} />
```

- Up is hollow, down filled: which way a bar went is never its colour alone. The colours are the design's, given again as the look changes (`useChartColours`), on a transparent background.
- The moments are written on the clock of `timeZone`, the data's, wherever the page is read: on the axis, in the readout, in the table. `onRead` is told the moment read in milliseconds, as it was given.
- Bars are sorted, a moment given twice kept once (the last given); a bar that cannot be drawn (a high under its low, a price that is no number) is left out, and the developer told once. A gap (`{ t }`) is a moment with no bar: a pause in trading.
- Bars of no fixed length (range bars, a bar each time the price has moved so far) say when they began and ended, `period: { from, to }`: that is what is read, in place of `t`, which is their place on the axis alone. Several may begin in the same second: give each a `t` of its own, a second apart.
- A marker falls on the bar that holds its moment: give the moment as it is, a trade's to the second. One in a gap, before the first bar or past the last, marks none.
- `lines` are drawn over the prices, on their scale: `compare` in the compare colours in their order (four at most), `trend` in the colour of its direction, `level` in the series colour, `band` dashed. In the readout a line is its swatch, its name and its value at the bar read, blank where it has none (the price of a trade, once it is sold): it is the lines' legend too. `pane` is one line under the prices, in a panel of its own, with its own markers and decimals.
- `live` draws the last bars as they move, a quote at a time, without the page being drawn again, and they are read as the others are, at what they are worth now. It says the bars moving now, the last of `data` and any opened after it: one that closed stays as it was last drawn until the page gives `data` again, with that bar in it, at each close or every few minutes. A bar before the last one drawn is left for the next `data`.
- A channel goes on from the `data` given with it. When the page shows something else (another length of bar, another market), give its data with a channel made for it: the last of the bars before would be drawn among the new ones.
- `view` is a key of what is shown: when it changes, the whole period (or the range chosen) comes into view; a refresh of the same view keeps the reader's zoom. `focus` brings two moments into view in its place: one trade of a day.
- Sent to a `focus`, a period or by a key, it glides there, the scale of its prices with it, and a bar that comes pushes the others along; the reader's hand stops it. Other bars (another `view`) are drawn at once, as everything is with `animated={false}`.
- `details(bar)` says more of a bar, in the readout and the table: it is given the bar as the page gave it, what else it carries included.
- The wheel scrolls the page: ⌘ or Ctrl with it, or a pinch, zooms; a drag scrolls the bars.
- The library's licence asks for its notice and a link to TradingView on the page that shows it: the chart carries both, the notice under its plot, the link as the logo on it. Neither is an option, and the page has nothing to add.
- An error goes in a `QueryState` around it; `loading` shows candles of a skeleton, and with no bars it says so.
- Prices against a line of values, without candles: a `LineChart`. A trend in a tile: a `Sparkline`.

## Accessibility

The plot is one stop of the keyboard, an application named by its `aria-label` ("Candlestick chart" without one), which says its keys. A bar reached is said to a screen reader (its moment, or when it began and ended, its four prices, its change since the close before), and its figures stand in the readout above the chart, for the eye. A table out of sight gives screen readers the bars in view, the last hundred of them at most; the keys reach every bar. The library's logo is a link, named in the interface's language; the periods above the chart are a `SegmentedControl`.

| Key | What it does |
|---|---|
| →, ← | The next bar, or the one before (from nothing read: the first in view, or the last) |
| Page Up, Page Down | A tenth of the bars in view on, or back |
| Home, End | The first bar in view, the last |
| +, − | Fewer bars in view, or more, about the bar read |
| Escape | Lets the bar read go; with none read, it is left to what is around the chart |

## Import

```tsx
import { CandlestickChart } from 'ioiti-ui/candles'
```

## Props

### CandlestickChart

| Prop | Type | Default | What it does |
|---|---|---|---|
| `data` | `(B \| CandleGap)[]` | required | The bars, and the moments with none (`{ t }`), in any order: sorted, a moment given twice kept once (the last). |
| `timeZone` | `string` | `'UTC'` | The time zone of the moments (the market's): its wall clock on the axis, in the readout and the table. UTC by default. |
| `decimals` | `number` |  | Decimals the prices are written with: as many as the bars have, from 2 to 5, by default. |
| `formatPrice` | `(value: number) => string` |  | A price, in the readout, the table and on its scale: in the interface's locale, to `decimals`, by default. |
| `showVolume` | `boolean` | `true` | The bars' volume along the bottom of the prices, where they have one. On by default. |
| `volumeLabel` | `string` |  | What the volume stands for, in the readout and the table: "Volume" in the interface's language by default. |
| `markers` | `CandleMarker[]` |  | Bars marked: a trade, an alert. |
| `lines` | `CandleLine[]` |  | Lines over the prices, on their scale: what was measured on them. |
| `pane` | `CandlePane` |  | A line under the prices, in a panel of its own: an index under what follows it. |
| `live` | `CandleLive<B> \| null` |  | The last bars as they move, drawn as they come without the page being drawn again. |
| `ranges` | `CandleRange[]` |  | The periods it shows, as choices above it ("1D", "1W", "All"): each the end of the data, or all of it. |
| `range` | `string` |  | The period shown (a range's `value`), held by the caller. |
| `defaultRange` | `string` |  | The period shown first; the last of `ranges` by default. |
| `onRangeChange` | `(range: string) => void` |  | Told of the period chosen. |
| `view` | `string` |  | Changes when another view is shown (another instrument, another day): the whole period, or the range chosen, comes back into view. The same view refreshed keeps its zoom. |
| `focus` | `{ from: Moment; to: Moment } \| null` |  | Moments to bring into view in place of the whole period: one trade of a day. |
| `pictureRef` | `RefObject<CandlePicture \| null>` |  | Given, while the chart is on screen, what draws its picture: a canvas of what it shows, its markers included. |
| `onRead` | `(t: number \| null) => void` |  | Told of the moment read (under the pointer, or reached by the keys), in milliseconds; `null` once none is. |
| `details` | `(bar: B) => ChartDetail[]` |  | More to say of a bar, as it was given, in the readout and the table: "Spread 0.02". |
| `height` | `number` | `320` | The height of its plot, in pixels; 320 by default. |
| `loading` | `boolean` | `false` | The bars are on their way: a skeleton of candles in their place. |
| `animated` | `boolean` | `true` | It glides where it is sent (`focus`, a period, a key), its prices' scale with it, and a bar that comes pushes the others along (not where motion is reduced). Other bars are drawn at once. |
| `aria-label` | `string` |  | Its name for a screen reader, and its table's caption: "Candlestick chart" in the interface's language by default. |
| `className` | `string` |  | The classes of its outermost element. |

## Examples

Each is a file, written as an application would write it.

- **A day of bars, read by the keys** (`../examples/charts/candlestick-chart/a-day.tsx`): A share traded in New York, a bar every five minutes, its volume along the bottom, on the market’s clock. Up is hollow, down filled. The readout says the bar under the pointer, else the last; the plot is one stop of the keyboard, whose arrows go from bar to bar, plus and minus zoom.
- **Trades marked, a line over it and an index under** (`../examples/charts/candlestick-chart/trades-and-lines.tsx`): The trades of the day at their price, in their tones; the average price traded at (VWAP) over the bars, on their scale; the index the share follows in a panel of its own. The readout says each at the bar read.
- **Periods to choose, and a pause** (`../examples/charts/candlestick-chart/ranges-and-gaps.tsx`): A week of quarter-hour bars, the last two days in view: the choices above it bring the end of the data into view, or all of it. Trading stopped for an hour on Wednesday: four moments with no bar, a gap.
- **Sent to a moment** (`../examples/charts/candlestick-chart/sent-to-a-moment.tsx`): Given two moments to show (focus), the chart glides there, its prices’ scale with it; from one to another far away, it steps back first, so that one sees where in the week one goes. The reader’s hand stops it.
- **Bars of no fixed length** (`../examples/charts/candlestick-chart/range-bars.tsx`): Range bars, a new one each time the price has moved by half a point: each says when it began and when it ended (period), and that is what is read, its place on the axis aside. A trade is marked on the bar that ran at its moment.
- **The last bars as they move** (`../examples/charts/candlestick-chart/live.tsx`): A quote moves the last bar, through live: the chart and its readout are drawn again, not the page, which is drawn once a bar closes, with the bars so far. The zoom the reader chose is kept.
- **On its way, or nothing** (`../examples/charts/candlestick-chart/loading-and-empty.tsx`): Skeleton candles while the bars are on their way; with none, it says so. An error goes in a QueryState around it.
