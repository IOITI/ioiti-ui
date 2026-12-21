# CandlestickChart

Prices over time, a candle a bar: its open, its high, its low and its close, what traded under it, trades marked, lines over it and a line under it, the last bars as they move. An entry of its own, `ioiti-ui/candles`, drawn by Lightweight Charts, an optional peer the application installs (`npm install lightweight-charts`).

**You provide** `aria-label`, `data` (`[{ t, open, high, low, close, volume? }]`, a moment with no bar `{ t }`), `timeZone` (the market's); `decimals` or `formatPrice`, `showVolume`, `volumeLabel`; `markers` (`[{ t, label, position, shape, tone, price? }]`), `lines` (`[{ key, label, points, kind }]`), `pane` (`{ label, points, markers?, decimals? }`); `live` (`{ current(), subscribe(draw) }`); `ranges` (`[{ value, label, span? }]`) with `range`, `defaultRange`, `onRangeChange`; `view`, `focus`, `pictureRef`, `onRead`, `details(bar)`, `height`, `loading`.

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
- `lines` are drawn over the prices, on their scale: `compare` in the compare colours in their order (four at most), `trend` in the colour of its direction, `level` in the series colour, `band` dashed. `pane` is one line under the prices, in a panel of its own, with its own markers and decimals.
- `live` draws the last bars as they move, a quote at a time, without the page being drawn again: the page gives `data` again once a bar closes. A bar given by `live` before the last one drawn is left for the next data.
- `view` is a key of what is shown: when it changes, the whole period (or the range chosen) comes into view; a refresh of the same view keeps the reader's zoom. `focus` brings two moments into view in its place: one trade of a day.
- The wheel scrolls the page: ⌘ or Ctrl with it, or a pinch, zooms; a drag scrolls the bars. The library's logo, a link to TradingView, stays on the chart: its licence asks for it.
- An error goes in a `QueryState` around it; `loading` shows candles of a skeleton, and with no bars it says so.
- Prices against a line of values, without candles: a `LineChart`. A trend in a tile: a `Sparkline`.

## Accessibility

The plot is one stop of the keyboard, an application named by its `aria-label` ("Candlestick chart" without one), which says its keys. A bar reached is said to a screen reader (its moment, its four prices, its change since the close before), and its figures stand in the readout above the chart, for the eye. A table out of sight gives screen readers the bars in view, the last hundred of them at most; the keys reach every bar. The library's logo is a link, named in the interface's language; the periods above the chart are a `SegmentedControl`.

| Key | What it does |
|---|---|
| →, ← | The next bar, or the one before (from nothing read: the first in view, or the last) |
| Page Up, Page Down | A tenth of the bars in view on, or back |
| Home, End | The first bar in view, the last |
| +, − | Fewer bars in view, or more, about the bar read |
| Escape | Lets the bar read go; with none read, it is left to what is around the chart |
