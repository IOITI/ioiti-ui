# KpiStrip

Secondary figures in one panel, divided by hairlines: as many across as there are (six at most), three on a tablet, two on a phone.

**You provide** `items` (`[{ label, value, hint?, change?, goodWhen?, changeFormat? }]`, what a `KpiTile` takes); `title`; `period` (what the changes are compared with, said once); `columns` (2–6) to set the count from 1024px; `stale` once what sends its figures stops, and `animate` for digits that move as they change (both by themselves in a `QueryState` with `every`).

```tsx
<KpiStrip title="This week" period="Compared with last week"
  items={[{ label: 'Orders', value: '214', change: 6.5 }, { label: 'Refunds', value: '9', change: 12.5, goodWhen: 'down' }]} />
```

- The figures that support the tiles above it: a `KpiGrid` first, a strip under it, never a strip alone at the top of a page.
- Each figure is a term and its value (`dl`); its change is signed and in the tone of what it means, as a tile's.
- Once back to a tab hidden for a minute or more, a figure with a line under it says there by how much it changed meanwhile, as a tile's.
- The hairlines are `border` at 70%, drawn by each figure and cut at the panel's edge: they hold however the row wraps. Under glass it is `glass-card` with a lit edge.

## Import

```tsx
import { KpiStrip } from 'ioiti-ui'
```

## Props

### KpiStrip

| Prop | Type | Default | What it does |
|---|---|---|---|
| `items` | `KpiStripItem[]` | required |  |
| `title` | `ReactNode` |  | Its heading. |
| `period` | `ReactNode` |  | What the changes are compared with, said once ("Compared with yesterday"). |
| `columns` | `2` · `3` · `4` · `5` · `6` |  | How many side by side on a wide screen: as many as there are figures, six at most, by default. |
| `animate` | `boolean` |  | The digits that changed move, up as a figure rises and down as it falls, as KpiTile's. By itself in a `QueryState` that says how often it asks (`every`), `false` for figures drawn at once there too. Once the tab is come back to, a figure with a line under it (its change, its hint) says there by how much it changed meanwhile, as KpiTile's. |
| `stale` | `boolean` |  | Its figures are old: what sends them stopped. They are muted, their changes with them, and a screen reader hears that they are stale. By itself in a `QueryState` that says how often it asks (`every`). |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Secondary figures** (`../examples/figures/kpi-strip/strip.tsx`): In one panel, divided by hairlines: as many across as there are (six at most), three on a tablet, two on a phone. It takes what a tile takes: a label, a value, a change.
- **Under the tiles** (`../examples/figures/kpi-strip/under-tiles.tsx`): The figures that support the tiles above it: a KpiGrid first, the strip under it, never a strip alone at the top of a page.
- **Columns** (`../examples/figures/kpi-strip/columns.tsx`): columns sets the count from 1024 px: six figures in three columns wrap into two rows, the hairlines holding however they wrap. A figure without a change says its hint.
