# Sparkline

The trend of a figure, small and without axes, in a `KpiTile` or a table's cell; its colour says the direction.

**You provide** `label`, `values`, `width`, `height`; `tone` (a `SignTone`: `positive` where down is good, `neutral` for no direction); `variant="bars"` (bars start at zero, a loss below).

```tsx
<Sparkline label="Orders per day" values={[160, 172, 168, 190, 184, 201, 209]} width={180} height={32} />
```

- A trend that takes one more value glides on; another trend, less than half of its values the same, is drawn at once.

## Import

```tsx
import { Sparkline } from 'ioiti-ui'
```

## Props

### Sparkline

| Prop | Type | Default | What it does |
|---|---|---|---|
| `values` | `number[]` | required |  |
| `variant` | `line` · `bars` | `'line'` | A line (the default), or bars from zero: a gain up, a loss down. |
| `tone` | `auto` · `positive` · `negative` · `neutral` | `'auto'` | Its colour: `auto` says the direction (a line by its last value against its first, each bar by its sign), a tone (a SignTone) says one for all, `neutral` is the series colour (the accent's, where the look has one). Where down is good (a delay), give the tone. |
| `width` | `number` | `96` | In pixels. |
| `height` | `number` | `24` |  |
| `label` | `string` |  | What it shows ("Orders per day"): a screen reader hears it before its first, last, highest and lowest values. |
| `format` | `(value: number) => string` |  | A value as a screen reader hears it: as the interface's locale writes it by default, whole or to two decimals. |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **In a KPI tile** (`../examples/figures/sparkline/in-tiles.tsx`): The trend of a figure, small and without axes, under the figure it is the trend of. Where down is good (a delay), it is given its tone.
- **In a table’s row** (`../examples/figures/sparkline/in-a-table.tsx`): A week in a cell, at its default size; its tone set by what is good for that column.
- **Tones and bars** (`../examples/figures/sparkline/tones-and-bars.tsx`): Its colour says the direction (its last value against its first), or the tone given. Bars start at zero, a loss below.
