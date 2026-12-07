# FunnelChart

Where things went, stage after stage: each stage's count and its share of the first, and what it lost on the way to the next, in words.

**You provide** `stages` (`[{ label, value, dropLabel?, color? }]`, the widest first), `noun` (what is counted, `Users` by default), `summaryLabel` (beside the last stage's share, `overall conversion` by default), `formatValue`; `showSummary`, `aria-label`, `emptyText`, `animated`.

```tsx
<FunnelChart noun="Visits" summaryLabel="of the visits ended in a purchase" stages={[
  { label: 'Visited', value: 12480, dropLabel: 'left on the first page' },
  { label: 'Added to the basket', value: 1380, dropLabel: 'left the basket' },
  { label: 'Paid', value: 642 },
]} />
```

- The stages take `chart-funnel-1…5`, one hue from strong to light (the accent's own ramp with one); a sixth stage keeps the fifth's colour. What is lost between two stages is a fading band, its share in `negative`.
- Above it: the share that went all the way, and the biggest drop, named by its `dropLabel`.
- The up and down arrows read a stage (its count, its share, what it lost), Escape leaves; a table gives screen readers every figure.

## Accessibility

An image named by its `aria-label` (how many stages, from the first to the last, without one) and a stop of the keyboard: its arrows move the stage its tooltip shows, for the eye. A screen reader reads every stage in a table out of sight instead.

| Key | What it does |
|---|---|
| ↓, ↑ | The next stage, or the one before |
| Escape | Hides the tooltip |

## Import

```tsx
import { FunnelChart } from 'ioiti-ui'
```

## Props

### FunnelChart

| Prop | Type | Default | What it does |
|---|---|---|---|
| `stages` | `FunnelStage[]` | required |  |
| `formatValue` | `(n: number) => string` |  | A stage's value: as the interface's locale writes it by default, to a tenth at most ("1,234.5"). |
| `showSummary` | `boolean` | `true` | Overall conversion + biggest drop-off line above the chart (default true) |
| `animated` | `boolean` | `true` |  |
| `aria-label` | `string` |  | Its name for a screen reader, and its table's caption. By default, in the interface's language, "Funnel with 4 stages from Visited to Paid" and "Funnel data". |
| `className` | `string` | `""` |  |
| `summaryLabel` | `string` |  | What the last stage is of the first, beside its share ("of the visits ended in a purchase"); "overall conversion" in the interface's language by default. |
| `noun` | `string` |  | What is counted, in the tooltip and the table ("Visits"; EasyUI's "Users", in the interface's language, by default). |
| `emptyText` | `string` |  | Said in place of the chart when there is no stage; "No data" in the interface's language by default. |

## Examples

Each is a file, written as an application would write it.

- **Stages and what each lost** (`../examples/charts/funnel-chart/stages.tsx`): Where things went, stage after stage: what each stage lost on the way to the next, in words; above it, the share that went all the way and the biggest drop.
- **Without its summary** (`../examples/charts/funnel-chart/without-summary.tsx`): Under a heading that says it already, showSummary={false} leaves the stages alone.
- **No stage yet** (`../examples/charts/funnel-chart/empty.tsx`): With no stage, it says so in the words given (emptyText).
