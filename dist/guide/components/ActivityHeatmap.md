# ActivityHeatmap

Days on a calendar, or weekday by hour: signed values take two scales (gains in teal, losses in red), each step one size on either side, and a cell with nothing is not a cell of zero.

**You provide** `aria-label`. For days: `data` (`[{ date: 'YYYY-MM-DD', value, detail? }]`), `weeks` (the most shown, `53` by default), `startDate`, `endDate`, `weekStart` (`0` Sunday … `6` Saturday; IoitiProvider's first day by default). For hours: `mode="hours"`, `matrix` (a row per `rowLabels`, a column per `hours`, `null` for a cell with nothing), `details`. Then `diverging` (`{ positive, negative }`, four colours each) for signed values or `color` for one scale; `format`, or `unit`; `summary`, `emptyText`, `legend` (the catalogue's "Less" and "More" by default), `minCell`, `animated`.

```tsx
<ActivityHeatmap aria-label="Result of each day" data={days} weeks={21} weekStart={1} legend={['Loss', 'Gain']}
  diverging={{
    positive: ['var(--chart-gain-1)', 'var(--chart-gain-2)', 'var(--chart-gain-3)', 'var(--chart-gain-4)'],
    negative: ['var(--chart-loss-1)', 'var(--chart-loss-2)', 'var(--chart-loss-3)', 'var(--chart-loss-4)'],
  }}
  format={(value) => formatMoney(value, 'EUR', true)} />
```

- One scale is `chart-series` in four steps of strength (the accent's with one); signed values take `chart-gain-1…4` and `chart-loss-1…4`, given as `diverging`. A cell with nothing is a faint grey. A cell whose figure changes fades from one step to the other.
- Above the grid, the total (or `summary`) and the best and worst cell (the peak, on one scale); below it, the legend's steps between its two words.
- The arrow keys move from cell to cell and Escape leaves; a cell's figure, with its `detail`, is in a tooltip and said to screen readers. Narrow, it drops its oldest weeks before a cell gets smaller than `minCell`.
- As a week passes, the new one pushes the others along.

## Accessibility

An image named by its `aria-label` (its summary, without one) and a stop of the keyboard: its arrows go from cell to cell, from the first of its newest column, each cell said as it is reached (its day or its hour, its figure, its `detail`).

| Key | What it does |
|---|---|
| ←, → | The column before, the next: a week, or an hour |
| ↑, ↓ | The row above, below: a day of the week, or a row of `rowLabels` |
| Escape | Hides the tooltip |

## Import

```tsx
import { ActivityHeatmap } from 'ioiti-ui'
```

## Props

### ActivityHeatmap

| Prop | Type | Default | What it does |
|---|---|---|---|
| `mode` | `calendar` · `hours` | `"calendar"` | Calendar: one cell per day (GitHub style) · hours: weekday × hour grid |
| `data` | `HeatDay[]` | `[]` | Calendar mode |
| `matrix` | `(number \| null)[][]` |  | Hours mode: a row per row label × a column per hour. ioiti-ui: null for a cell with nothing. |
| `rowLabels` | `string[]` |  | Hours mode row names (default Mon…Sun). ioiti-ui: as many rows as names; by default the days Monday first, as the provider's locale names them. |
| `hours` | `number[]` | `ALL_HOURS` | Hours mode, the hours shown as columns (default 0 to 23). |
| `details` | `(string \| null \| undefined)[][]` |  | Hours mode, a line under each cell's value in its tooltip. |
| `weeks` | `number` | `53` | Most weeks to show. Narrow screens automatically show fewer (default 53) |
| `endDate` | `string \| Date` |  | Last day shown (default: latest date in data) |
| `startDate` | `string \| Date` |  | Calendar mode, no day drawn before it (the start of a period). |
| `weekStart` | `0` · `1` · `2` · `3` · `4` · `5` · `6` |  | 0 = Sunday, 1 = Monday. ioiti-ui: any day (… 6 = Saturday); by default the provider's first day of the week (IoitiProvider: Monday in en-GB), not Sunday. |
| `color` | `string` | `"var(--chart-series)"` |  |
| `diverging` | `DivergingColors` |  | Signed values on two scales, in place of `color`. |
| `unit` | `string` |  | Plural noun used in the tooltip / summary. ioiti-ui: written after each number as given; by default the provider's word, which counts ("1 contribution", "12 contributions": `heatmap.unit`). |
| `format` | `(value: number) => string` |  | How a value is written (its unit included), in place of the number and `unit`. |
| `summary` | `ReactNode` |  | In place of the total over the grid. |
| `emptyText` | `string` |  | What a cell with nothing says. |
| `legend` | `[string, string]` |  | The two ends of the legend (default Less, More, in the provider's words). |
| `minCell` | `number` | `11` | Smallest cell size in px before weeks are dropped (default 11) |
| `animated` | `boolean` | `true` |  |
| `aria-label` | `string` |  | The grid's name; by default "Activity heatmap." and its summary, in the provider's words. |
| `className` | `string` | `""` |  |

## Examples

Each is a file, written as an application would write it.

- **Days on a calendar** (`../examples/charts/activity-heatmap/calendar.tsx`): A day a cell, in four steps of the series colour; above it the total and the peak. Narrow, it drops its oldest weeks rather than shrink its cells.
- **Gains and losses** (`../examples/charts/activity-heatmap/gains-and-losses.tsx`): Signed values take two scales (gains in teal, losses in red), each step one size on either side; the best and the worst day above it.
- **Weekday by hour** (`../examples/charts/activity-heatmap/weekday-by-hour.tsx`): A row a weekday, a column an hour. A cell with nothing is not a cell of zero: it says so (emptyText).
