# StatCard

A figure and its line over time, in a `StatGrid`: the line can be scrubbed with the pointer or the arrows to read a day; the change is shown only against what it changes from.

**You provide** `label`, `value`, `format(value)`, `trend` (values in order) and `trendLabels`; `previous` (the change is computed) or `delta` (a percentage); `period` ("vs last week"); `goodWhen="down"` where less is better; `stale` once what sends it stops (by itself in a `QueryState` with `every`).

```tsx
<StatCard label="Revenue" value={23950} previous={21480} period="vs last week"
  trend={[18200, 19400, 21480, 20100, 23950]} format={(v) => formatMoney(v)} />
```

- Its line glides on, and its latest point beats once, as another value comes. Stale, its figure and its change are muted, and its name says so.
- It is there in 320 ms, once; a change of tone fades to the next.

## Accessibility

A stop of the keyboard, a group named by its label, its figure and its change ("Revenue: €23,950.00, up 11.5%"); its line is an image named by its trend ("Revenue trend from €18,200.00 to €23,950.00"). Its arrows read the line a point at a time, each point's name and figure said as it is reached.

| Key | What it does |
|---|---|
| ←, → | The point before, the next; the first press, either way, the last point |
| Escape | Back to the figure |

## Import

```tsx
import { StatCard, StatGrid } from 'ioiti-ui'
```

## Props

### StatCard

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` | required |  |
| `value` | `number` | required | The headline number (usually the latest point of `trend`) |
| `trend` | `number[]` | required | Points for the sparkline, oldest → newest |
| `trendLabels` | `string[]` |  | Names for each trend point, shown while scrubbing (e.g. "Oct 12") |
| `previous` | `number` |  | Previous-period value → the delta is computed from it |
| `delta` | `number` |  | …or give the delta in percent directly |
| `goodWhen` | `up` · `down` | `"up"` | Which direction is good news. Use "down" for churn, latency, costs |
| `period` | `string` |  | Text under the number, e.g. "vs last 30 days" (ioiti-ui: by default "vs previous period", in the interface's language) |
| `format` | `(n: number) => string` |  | The figure and the line's points: as the interface's locale writes them by default ("1,234.5"). |
| `toneOf` | `(n: number) => string \| undefined` |  | A class for the headline by the value shown (a profit green, a loss red), the scrubbed point's too. |
| `color` | `string` | `"var(--chart-series)"` |  |
| `animated` | `boolean` | `true` | The figure counted up and the line drawn in when they first show, then gliding on as a point comes. |
| `stale` | `boolean` |  | The figure is old: what sends it stopped. It is muted, its change with it, and a screen reader hears that it is stale. By itself in a `QueryState` that says how often it asks (`every`). |
| `className` | `string` | `""` |  |

### StatGrid

| Prop | Type | Default | What it does |
|---|---|---|---|
| `children` | `ReactNode` | required | The cards: StatCard's. |
| `className` | `string` | `""` |  |

## Examples

Each is a file, written as an application would write it.

- **A figure and its line** (`../examples/figures/stat-card/trend.tsx`): Scrub the line, with the pointer or the arrows, to read a day. The change is shown only against what it is told it changes from: previous, or delta.
- **A tone by value** (`../examples/figures/stat-card/tone.tsx`): toneOf gives the headline a tone by the value shown, the scrubbed point’s too: a result green above zero, red below.
- **Among tiles** (`../examples/figures/stat-card/among-tiles.tsx`): A StatCard sits in a KpiGrid beside KpiTiles, where its line says more than a figure alone.
