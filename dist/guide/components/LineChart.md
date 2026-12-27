# LineChart

Values over time: up to four series compared in `chart-compare-1…4`, or one series in `chart-series` with an area, its limit and the moments that matter.

**You provide** `aria-label`, `data` (`[{ t, <key>: number | null }]`), `series` (`[{ key, label, dashed? }]`), `formatValue`, `timeZone`; `area`, `stacked`, `zero`, `height`; `references` (`[{ value, label, tone }]`), `markers` (`[{ t, label }]`), `details(point)` for the tooltip; `connectGaps`; `span` and `onSpanChange`, or `defaultSpan`, where a stretch of time can be chosen, and `overview` for a strip of all of it under the axis.

```tsx
<LineChart aria-label="Delay of the orders" data={readings} series={[{ key: 'delay', label: 'Delay' }]}
  area zero references={[{ value: 250, label: 'Limit, 250 ms', tone: 'danger' }]}
  formatValue={(v) => `${Math.round(v)} ms`} />
```

- A gap in the data is a gap in the line. A benchmark is `dashed`. A fifth series has no colour: compare four at most.
- `stacked` draws the series as bands, each on the one under it, the first at the bottom, from zero: the parts of a total over time (visits by channel, a balance by account). Each band is its colour, faint, under its edge in full. A moment missing one value is a gap across the whole stack, its total unknown (`connectGaps` joins across it); the tooltip lists the series as drawn, the top one first, then the total, and the table has a column of the totals. A band has no dashes.
- Parts of a total at one moment are a `DonutChart`, or a `Meter` with `parts`; over categories, a stacked `BarChart`.
- The pointer or the arrow keys read a moment; a table gives screen readers every point.
- With `span`, `defaultSpan` or `onSpanChange`, a stretch is chosen by dragging across the chart, or held by a finger then dragged: the scales glide to it, the value axis fitting what is in sight. "Whole period", or a double click, gives all of it back. `param.span()` keeps it in the address.
- `overview` puts all of it in a strip under the axis, the stretch shown a window on it: held by its middle it moves along, by an edge it widens or narrows, and a press beside it sends it there. The chart follows the hand, its value axis fitted a few times a second, and `onSpanChange` is told once, as it is let go of. For more than a screen can say at once (a day of minutes, a year of days): a chart that is read whole has no need of it. It takes 44 px more than `height`.
- Charts over the same time are read together in a `ChartGroup`.
- New data glides in, on either chart: the window, the scale and the points move together, one that comes growing from the end of the line. The data of another chart (more than half of its points were not there) is drawn at once.

## FanChart

What was expected as ranges that widen, and what happened over them: a simulation's or a forecast's bands (where 90 % and half of its paths went), its median dashed, the actual line drawn as far as it goes. Its x axis is a count or a measure (trades, months from now), never a time.

**You provide** `aria-label`, `data` (`[{ x, <key>: number | null }]`, sorted by `x`), `bands` (`[{ lower, upper, label }]`, widest first), `lines` (`[{ key, label, dashed? }]`), `formatValue`, `formatX` (a place in words: "After trade 12") and `formatXTick`, `xLabel`; `references`, `markers` (`[{ x, label }]`), `zero`, `height`, `details(point)`.

```tsx
<FanChart aria-label="Real trades against the backtest" data={cone}
  bands={[{ lower: 'p5', upper: 'p95', label: '90 % of the paths' }, { lower: 'p25', upper: 'p75', label: 'Half of the paths' }]}
  lines={[{ key: 'median', label: 'Expected', dashed: true }, { key: 'actual', label: 'Real trades' }]}
  xLabel="Trades" formatX={(n) => `After trade ${n}`} formatValue={(v) => `${v.toFixed(1)}%`} />
```

- Bands take the charts' muted colour, one over the other deepening it; the lines take the series colour, or the compare colours when there are more.
- A line stops where its values stop (`null`): the actual line ends at the last place known.
- The pointer or the arrow keys read a place, each line's value and each band's range there; a table gives screen readers every place. Its legend shows and hides a line or a band, one kept shown.
- A chart drawn on a canvas by another library (candles, a zoom) takes the same colours as values: `useChartColours()` gives them again when the theme, the accent or the material changes, and the chart applies them where it stands.
- A series hidden by the legend fades as the others take its room and the scale moves, and comes back where it is; the line of the moment read goes from one to the next with its tooltip.

## Accessibility

Each chart, `LineChart` and `FanChart`, is an image named by its `aria-label` ("Line chart of Delay" without one) and a stop of the keyboard: its arrows move the moment its tooltip shows, for the eye. A screen reader reads every figure in a table out of sight instead, captioned by its `aria-label`. The legend's items are buttons, pressed while what they stand for shows.

The strip of an `overview` is a group of the chart's name. Each edge of its window is the browser's range input, "Stretch shown, from" and "Stretch shown, to", its moment in words; the page is told once the key is let go of.

| Key | What it does |
|---|---|
| →, ← | The next moment (a place, in a `FanChart`), or the one before |
| Page Up, Page Down | A tenth of the moments on, or back |
| Home, End | The first moment, the last |
| Shift+→, Shift+← | In a `LineChart` whose stretch can be chosen: extends one from the moment read |
| Enter | Shows the stretch extended |
| Escape | Gives up the stretch being extended, hides the tooltip, or gives the whole period back, one at a time |
| →, ← | On an edge of an `overview`'s window: the next moment, or the one before (↑ and ↓ too) |
| Page Up, Page Down | On an edge: a tenth of the moments later, or earlier |
| Home, End | On an edge: the first moment, the last, but for the other edge |
| Shift with any of these | On an edge: moves both, the window as long as it was |

## Import

```tsx
import { LineChart, FanChart } from 'ioiti-ui'
```

## Props

### LineChart

| Prop | Type | Default | What it does |
|---|---|---|---|
| `data` | `LinePoint[]` | required |  |
| `series` | `LineSeries[]` | required |  |
| `area` | `boolean` | `false` | An area under the line, for a single series. |
| `stacked` | `boolean` | `false` | The series drawn as areas, each on the one under it, the first at the bottom, from zero: the parts of a total over time. A moment missing a value of one is a gap across them all (`connectGaps` joins across it); the tooltip and the table say the total too. |
| `references` | `LineReference[]` | `[]` | Horizontal lines: a limit, a target. |
| `markers` | `LineMarker[]` | `[]` | Moments marked across the chart: a restart, a release. |
| `zero` | `boolean` | `false` | Zero kept on the axis (a balance, a result), or the axis fitted to the values (a price, a delay). |
| `height` | `number` | `240` |  |
| `timeZone` | `string` | `'UTC'` | The time zone the times are read in. |
| `formatValue` | `(value: number) => string` |  | A value in the tooltip and the table: as the interface's locale writes it by default, to a tenth ("1,234.5"). |
| `formatTick` | `(value: number) => string` |  | A tick of the value axis: compact in the interface's locale by default ("1.2k"). |
| `formatTime` | `(t: number) => string` |  | The moment at the top of the tooltip and in the table: by default its day and time as the interface's locale writes them, on its clock ("07 Oct 2026, 09:30"), its day alone on an axis of days or months. |
| `details` | `(point: LinePoint, index: number) => ChartDetail[]` |  | More to say of a moment, under its series' values in the tooltip and in the table: "That day +€12.40". |
| `connectGaps` | `boolean` | `false` | A missing value is passed over and the line drawn through it: series measured on days of their own (runs compared over the days of each). A gap in the line otherwise. |
| `span` | `ChartSpan \| null` |  | The stretch of time shown, `null` for the whole. With it, `defaultSpan` or `onSpanChange`, the reader chooses one: by dragging across the chart, or with Shift and the arrows, then Enter; a double click, or a button, gives the whole back. The value axis fits what is shown. In a `ChartGroup` that has one, the group's. |
| `defaultSpan` | `ChartSpan \| null` |  | The stretch shown first, left to the chart: `null` for the whole, and one can be chosen. |
| `onSpanChange` | `(span: ChartSpan \| null) => void` |  | Told of the stretch chosen, `null` once the whole is back. |
| `overview` | `boolean` | `false` | All of it in a strip under the axis, the stretch shown a window on it: held by its middle it moves along, by an edge it widens or narrows, and a press beside it sends it there. The chart follows the hand, and those of its `ChartGroup` too where the group has a stretch; `onSpanChange` is told as it is let go of. 44 px more than `height`. |
| `showLegend` | `boolean` | `true` |  |
| `animated` | `boolean` | `true` | Lines drawn in when they first show, then gliding to new data, their axes with them (not where motion is reduced). Another chart's data, more than half of its moments not there before, is drawn at once. |
| `aria-label` | `string` |  | Its name for a screen reader, and its table's caption. By default, in the interface's language, "Line chart of Run 41, Run 42" and "Chart data". |
| `className` | `string` |  |  |

### FanChart

| Prop | Type | Default | What it does |
|---|---|---|---|
| `data` | `FanPoint[]` | required | Sorted by `x`. |
| `bands` | `FanBand[]` | required | The ranges expected, widest first: each a filled band between two keys. |
| `lines` | `FanLine[]` | required | Lines over the bands: what was expected (dashed), what happened. |
| `references` | `FanReference[]` | `[]` | Horizontal lines: a limit, zero. |
| `markers` | `FanMarker[]` | `[]` | Places marked across the chart: when something changed. |
| `zero` | `boolean` | `false` | Zero kept on the value axis, or the axis fitted to the values. |
| `height` | `number` | `260` |  |
| `formatValue` | `(value: number) => string` |  | A value in the tooltip and the table: as the interface's locale writes it by default, to a tenth ("1,234.5"). |
| `formatTick` | `(value: number) => string` |  | A tick of the value axis: compact in the interface's locale by default ("1.2k"). |
| `formatX` | `(x: number) => string` |  | A place on the x axis in words: "Trade 12"; its number as the interface's locale writes it by default. |
| `formatXTick` | `(x: number) => string` |  | A place on the x axis on its ticks: "12"; `formatX` otherwise. |
| `xLabel` | `string` |  | What the x axis counts, under it: "Trades"; the head of the table's first column too ("Place", in the interface's language, otherwise). |
| `details` | `(point: FanPoint, index: number) => ChartDetail[]` |  | More to say of a place, in the tooltip and the table. |
| `showLegend` | `boolean` | `true` |  |
| `animated` | `boolean` | `true` | Lines drawn in when they first show, then gliding to new data with their bands and axes (not where motion is reduced). Another chart's data, more than half of its places not there before, is drawn at once. |
| `aria-label` | `string` |  | Its name for a screen reader, and its table's caption. By default, in the interface's language, "Fan chart of Expected, Actual" and "Chart data". |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Things compared** (`../examples/charts/line-chart/compared.tsx`): Up to four series, in the compare colours in their order; a benchmark dashed. Its legend under it; the pointer or the arrow keys read a moment, and a table gives screen readers every one.
- **One series, its limit and moments** (`../examples/charts/line-chart/limit-and-moments.tsx`): One series in the series colour, an area under it, the limit it must not cross and the moments that matter (a restart). A gap in the data is a gap in the line; a moment may say more (details).
- **Gaps, or joined across** (`../examples/charts/line-chart/gaps.tsx`): A gap stays a gap; series measured on days of their own are joined across the days they were not (connectGaps).
- **Stacked, the parts of a total** (`../examples/charts/line-chart/stacked.tsx`): Each series a band on the one under it, the first at the bottom, from zero: their total is the top. The tooltip lists them as drawn and adds the total, the table a column of it; the legend takes a band out and stacks the others again.
- **Stacked, a balance over a period** (`../examples/charts/line-chart/stacked-balance.tsx`): A household’s accounts, their total a balance: the period kept in the address by a SegmentedControl, the balance and its change in a KpiTile above, the moments that matter marked, and each day’s change said in the tooltip (details).
- **Narrow, or with nothing** (`../examples/charts/line-chart/narrow-and-empty.tsx`): Narrow, it names fewer moments on its axis; with no data, it says so in place of an empty frame.
- **FanChart: what was expected, and what happened** (`../examples/charts/line-chart/fan-expected-and-actual.tsx`): The ranges a simulation’s paths went through (90 % and half of them), its median dashed, the actual line as far as it goes over them. Its x axis counts steps, not times; the pointer or the arrow keys read a place, and a table gives screen readers every one.
- **FanChart: a forecast against a limit** (`../examples/charts/line-chart/fan-forecast-and-limit.tsx`): One band and its median over months to come, the limit not to cross in its tone and the place something changes marked; without an actual line, a forecast alone.
- **On a canvas, in the same colours** (`../examples/charts/line-chart/canvas.tsx`): A chart another library draws on a canvas (candles, a zoom) knows no token: useChartColours gives the design’s colours as values, again when the theme, the accent or the material changes, and the chart applies them where it stands.
- **A stretch of it** (`../examples/charts/line-chart/a-stretch.tsx`): Drag across it, or Shift and the arrows then Enter: the chart shows that stretch, its axis fitting what is in sight. The button, or a double click, gives the whole back. The page holds it (span), in its address if it likes (param.span).
- **All of it, under the stretch** (`../examples/charts/line-chart/overview.tsx`): A strip under the axis has the whole day, the stretch shown a window on it. Hold it by its middle and it moves along, by an edge and it widens; press beside it, and it goes there. The chart follows the hand, and the page is told as you let go (onSpanChange).
