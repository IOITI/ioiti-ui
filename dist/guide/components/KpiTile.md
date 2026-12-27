# KpiTile

The figures a page is about, in a `KpiGrid` (four across from 1280px, or the `columns` asked; two on a phone): a lead tile two columns wide, each change in the tone of what it means, a tile that needs attention tinted and saying why.

**You provide** for `KpiTile`: `label`, `value` (already formatted), `hint` (what it is out of, or since when), a `Sparkline` or a `Meter` as children; `change` (a percentage: `2.5` is "+2.5%"), `goodWhen` (`up` · `down`: down for a cost, a latency), `changeFormat` for another unit; `lead`; `tone` (`warning` · `danger`) always with its `toneLabel`; `stale` once what sends it stops, and `animate` for digits that move as they change (both by themselves in a `QueryState` with `every`). For `KpiGrid`: `columns`, `period` (what the changes are compared with).

```tsx
<KpiGrid period="Compared with yesterday">
  <KpiTile lead label="Revenue" value={formatMoney(12400)} change={8.4}><Sparkline values={day} /></KpiTile>
  <KpiTile label="Median delivery" value="2.4 days" change={-6.1} goodWhen="down" />
  <KpiTile label="Disk" value="91%" tone="warning" toneLabel="Near the limit"><Meter ratio={0.91} tone="warning" label="Disk used" /></KpiTile>
</KpiGrid>
```

- The label in `small`, the figure in `figure` with proportional digits. Tiles come first on a dashboard, under the `PageHeader`.
- A change is signed, an arrow its way, in `positive` or `negative` by its meaning; a screen reader hears "up 8.4%". Say the period once, with `period`, not in every tile.
- Where its data is asked again and again, the digits that changed move, up as the figure rises and down as it falls, its change's with them; `animate={false}` for a figure drawn at once. The answer to another question (other days) is drawn at once by itself.
- Once back, after a minute or more with its tab hidden, each figure says at the first answer by how much it changed since you left ("+€310.20 since 14:02"; in points for a percentage), in place of the line under it: for eight seconds, longer while pointed at, in the tone of its change where it has one. Never at an ordinary refresh, nor where it could be false (another unit, a text that is no figure). A line that holds a link or a button keeps its place.
- Stale, its figure and its change are `text-muted`, and a screen reader hears it.
- A lead tile takes two columns, its chart beside the figure from 640px; on a phone it is a whole row.
- A tone is a 5% tint of its colour (`warning`; `negative` for `danger`) and its word with a dot: never the colour alone.
- A ratio against a limit (a disk, a quota) is a `Meter` in the tile.
- Under glass a tile is `glass-tile` with a lit edge: frosted, blurred 24px; in light, lit from above with a glow of the accent from a corner that changes from tile to tile.
- A tone that changes fades to the next, the tile's ground and edge with it.

## Import

```tsx
import { KpiTile, KpiGrid } from 'ioiti-ui'
```

## Props

### KpiTile

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` | required |  |
| `value` | `ReactNode` | required | The figure. Proportional digits: tabular ones look loose at this size. |
| `hint` | `ReactNode` |  | One line of context under the figure (the limit, the period...). |
| `change` | `number` |  | The figure's change, signed and in the tone of what it means: a percentage by default, as the provider's locale writes one (`2.5` is "+2.5%"; "+2,5 %" in French), what `changeFormat` writes otherwise. What it is compared with is said once, by KpiGrid's `period`, or by `hint`. |
| `goodWhen` | `up` · `down` |  | Which way is good news: `down` for a cost, a latency, a churn. Up by default. |
| `changeFormat` | `(change: number) => string` |  | Writes the change, signed (`(n) => formatMoney(n, 'EUR', true)`, `useFormat()`'s for the provider's locale). |
| `lead` | `boolean` | `false` | The tile that leads a row: two columns wide, its chart beside the figure from a tablet up. |
| `animate` | `boolean` |  | The digits that changed move, up as the figure rises and down as it falls, its change's with them: where `value` is a text or a number, or a `SignedValue`. By itself in a `QueryState` that says how often it asks (`every`), `false` for a figure drawn at once there too. Once a tab hidden for a minute or more is come back to, the figure says by how much it changed meanwhile, for a few seconds, in place of the line under it. |
| `stale` | `boolean` |  | The figure is old: what sends it stopped. It is muted, its change with it, and a screen reader hears that it is stale. By itself in a `QueryState` that says how often it asks (`every`). |
| `children` | `ReactNode` |  | A meter or a sparkline. |
| `className` | `string` |  |  |
| `tone` | `undefined \| KpiTileTone` |  | `warning`, to watch; `danger`, to deal with. |
| `toneLabel` | `undefined \| string` |  | What the tone says, in a word or two: "Near the limit", "Failing". |

### KpiGrid

| Prop | Type | Default | What it does |
|---|---|---|---|
| `columns` | `2` · `3` · `4` · `5` · `6` | `4` | How many tiles side by side on a wide screen (1280 px; three from 1024 for five or six): four by default. |
| `period` | `ReactNode` |  | What the tiles' changes are compared with, said once above the row ("Compared with yesterday"), not in every tile; a screen reader hears it with the tiles. |
| `className` | `string` |  | The grid's own classes. |
| `children` | `ReactNode` | required |  |

## Examples

Each is a file, written as an application would write it.

- **The figures of a page** (`../examples/figures/kpi-tile/dashboard.tsx`): Four across from 1280 px, two on a phone. The lead tile takes two columns, its chart beside the figure; what the changes are compared with is said once, above the row.
- **A change and what it means** (`../examples/figures/kpi-tile/change.tsx`): Signed, an arrow its way, in the tone of what it means: down is good news for a cost or a delay (goodWhen="down"). changeFormat writes another unit than a percentage.
- **A tile that needs attention** (`../examples/figures/kpi-tile/attention.tsx`): Faintly tinted in its tone, warning or danger, and saying why in a word or two (toneLabel): never the colour alone.
- **Against a limit** (`../examples/figures/kpi-tile/limits.tsx`): No change to show: what the figure is out of, or since when, in its hint; a Meter for a ratio against a limit.
- **Three across** (`../examples/figures/kpi-tile/columns.tsx`): columns: the tiles side by side on a wide screen (2 to 6), two on a phone whatever is asked.
- **Once back** (`../examples/figures/kpi-tile/once-back.tsx`): Asked again every five seconds (QueryState’s every), the digits that changed move. Leave this tab for a minute or more, then come back: each figure says for a moment by how much it changed since you left, in place of the line under it.
