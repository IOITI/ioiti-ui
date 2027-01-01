# DonutChart

Parts of a whole, or one value against its limit as a half gauge: four segments take `chart-compare-1…4`, the rest one segment in `chart-muted`.

**You provide** `aria-label`, `data` (`[{ label, value, color? }]`), `centerLabel`; `variant="semi"` for a gauge; `showLegend`; `formatValue`.

```tsx
<DonutChart aria-label="Orders by channel" centerLabel="Orders" data={channels} />
```

- Hovering a segment or its legend line says its figure and share. More than five parts, or parts to compare exactly: a `BarChart`.
- A segment is known by its label: one that goes closes the ring, the others glide. A new total takes the place of the old one in a fade.

## Import

```tsx
import { DonutChart } from 'ioiti-ui'
```

## Props

### DonutChart

| Prop | Type | Default | What it does |
|---|---|---|---|
| `data` | `DonutDatum[]` | required |  |
| `variant` | `donut` · `semi` | `"donut"` | Donut: full ring · semi: half-ring gauge |
| `size` | `number` | `240` | Largest diameter in px (it shrinks to fit its container) |
| `thickness` | `number` | `16` |  |
| `centerLabel` | `string` |  | Text above the total in the centre (ioiti-ui: "Total" in the interface's language by default) |
| `otherLabel` | `string` |  | The name of the segment the fifth and those after it make together: the design compares four colours, never recycled (a segment given its own `color` keeps it, and nothing is grouped then). "Other" in the interface's language by default. |
| `formatValue` | `(n: number) => string` |  | A value, its total's too: as the interface's locale writes it by default, to a tenth ("1,234.5"). |
| `showLegend` | `boolean` | `true` |  |
| `animated` | `boolean` | `true` |  |
| `aria-label` | `string` |  | Its name for a screen reader, and its table's caption. By default, in the interface's language, "Donut chart. Total 750" ("Gauge chart…" for a gauge) and "Chart data". |
| `className` | `string` | `""` |  |

## Examples

Each is a file, written as an application would write it.

- **Parts of a whole** (`../examples/charts/donut-chart/parts-of-a-whole.tsx`): Four segments take the compare colours; the rest are one segment, in grey. The total in its centre; hovering a segment or its line of the legend says its figure and its share.
- **A gauge** (`../examples/charts/donut-chart/gauge.tsx`): One value against its limit, a half ring: what is left of the limit in grey, the legend left out.
- **Small, or with nothing** (`../examples/charts/donut-chart/small-and-empty.tsx`): Smaller and thinner in a tile; with no data, it says so.
