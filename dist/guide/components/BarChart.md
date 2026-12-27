# BarChart

Values by category, side by side or stacked, things compared in `chart-compare-1…4`; losses below zero, and `colorBy="sign"` colours each bar `chart-positive` or `chart-negative`.

**You provide** `aria-label`, `data` (`[{ label, <key>: number }]`), `series` (`[{ key, label }]`); `variant` (`grouped` · `stacked`), `colorBy="sign"`, `height`, `formatValue`, `formatTitle`, `details(datum)`.

```tsx
<BarChart aria-label="Margin by day" colorBy="sign" data={days} series={[{ key: 'margin', label: 'Margin' }]}
  formatValue={(v) => formatMoney(v)} />
```

- The arrow keys move from one category to the next; a table gives screen readers every figure. Ranked values with their labels: `BarList`.
- New data glides in, each category told by its label: a new day pushes the others along. Give no two the same.

## Accessibility

An image named by its `aria-label` (its series and how many categories, without one) and a stop of the keyboard: its arrows move the category its tooltip shows, for the eye. A screen reader reads every figure in a table out of sight instead. The legend's items are buttons, pressed while their series shows.

| Key | What it does |
|---|---|
| →, ← | The next category, or the one before |
| Home, End | The first category, the last |
| Escape | Hides the tooltip |

## Import

```tsx
import { BarChart } from 'ioiti-ui'
```

## Props

### BarChart

| Prop | Type | Default | What it does |
|---|---|---|---|
| `data` | `BarDatum[]` | required |  |
| `series` | `BarSeries[]` | required |  |
| `variant` | `grouped` · `stacked` | `"grouped"` | Grouped: bars side by side · stacked: bars on top of each other (changing it morphs) |
| `colorBy` | `series` · `sign` | `"series"` | `series` colours each series (one series in the series colour, things compared in the four compare colours, never recycled); `sign` colours each bar by its sign, a gain's colour up and a loss's down (daily gains and losses). |
| `height` | `number` | `260` |  |
| `formatValue` | `(n: number) => string` |  | A value in the tooltip and the table: as the interface's locale writes it by default ("1,234.5"). |
| `formatTick` | `(n: number) => string` |  | A tick of the value axis: compact in the interface's locale by default ("1.2k"). |
| `formatTitle` | `(datum: BarDatum, index: number) => string` |  | A category's heading in the tooltip and its row in the table ("12 Oct 2026" where the axis says "12 Oct"). |
| `details` | `(datum: BarDatum, index: number) => ChartDetail[]` |  | More to say of a category, under its series' values in the tooltip and in the table. |
| `tickAt` | `(datum: BarDatum, index: number) => boolean` |  | The categories the axis names (a time axis's round moments); as many as fit otherwise. |
| `integer` | `boolean` | `false` | Whole numbers on the value axis, for counts. |
| `marked` | `{ index: number; label: string }` |  | One category set apart, a result among those it is set against (a run among random ones), for one series: its bar in the series colour and a line through it, named above; the others in the muted grey. |
| `showLegend` | `boolean` | `true` |  |
| `animated` | `boolean` | `true` | Entrance animation (also disabled by prefers-reduced-motion). ioiti-ui: new data then glides in, whatever this says, each category told by its label: a new day pushes the others along. Another chart's, more than half of its categories not there before, is drawn at once. |
| `aria-label` | `string` |  | Its name for a screen reader, and its table's caption. By default, in the interface's language, "Bar chart of Profit, Fees across 7 categories" and "Chart data". |
| `className` | `string` | `""` |  |

## Examples

Each is a file, written as an application would write it.

- **Side by side or stacked** (`../examples/charts/bar-chart/grouped-or-stacked.tsx`): Things compared in the four compare colours, never recycled; changing the variant moves the bars from one to the other. The arrow keys move from one category to the next.
- **Gains and losses** (`../examples/charts/bar-chart/gains-and-losses.tsx`): Losses go below zero, and colorBy="sign" colours each bar as a gain or a loss. A category may say more: its title and details, in the tooltip and the table.
- **One set apart** (`../examples/charts/bar-chart/one-set-apart.tsx`): One category set apart among those it is set against, the others grey; counts step by whole numbers, the axis names every other one.
- **A value missing, or none** (`../examples/charts/bar-chart/missing-and-empty.tsx`): A value not counted is no bar and a dash, never a bar of zero; with no data, it says so.
