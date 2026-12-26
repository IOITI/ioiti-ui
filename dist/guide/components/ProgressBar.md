# ProgressBar

How far a piece of work has come, in words beside the bar and for a screen reader; in a tone when it goes wrong; breathing when its length is unknown. `BarList` ranks values as bars.

**You provide** `label`, `value`, `max`; `valueText` ("42 of 120 files"); `tone` (`neutral` · `success` · `warning` · `danger`); `size` (`sm` · `md`). Without a `value`, it is indeterminate.

```tsx
<ProgressBar label="Importing the files" value={42} max={120} valueText="42 of 120 files" />
```

- Work that leaves something once it is over (a run and its report) is held by a `WorkState`: the bar then fills to its end, a check drawn in place of its figure, before the result opens.
- The fill is `primary` (the accent's `brand` with one). A ratio against a limit, not a piece of work, is a `Meter` in a `KpiTile`.
- The digits of its percentage roll as it moves on.

## Import

```tsx
import { ProgressBar } from 'ioiti-ui'
```

## Props

### ProgressBar

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | `ReactNode` | required | What is under way: "Importing the files". |
| `value` | `number` |  | Done so far, out of `max`. None for work whose length is not known: the bar then says it is working. |
| `max` | `number` | `100` |  |
| `valueText` | `string` |  | The progress in words, said beside the bar and to a screen reader: "42 of 120 files". The percentage otherwise, as the provider's locale writes one ("42%"; "42 %" in French). |
| `tone` | `neutral` · `success` · `warning` · `danger` | `'neutral'` |  |
| `size` | `sm` · `md` | `'md'` |  |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Its value in words** (`../examples/states/progress-bar/values.tsx`): How far a piece of work has come, in words beside the bar and for a screen reader; the percentage when no words are given. A long label wraps.
- **Tones and sizes** (`../examples/states/progress-bar/tones.tsx`): Neutral while it runs, success once done, warning and danger when it goes wrong; sm in a card or a row.
- **Of unknown length** (`../examples/states/progress-bar/indeterminate.tsx`): Without a value, the fill breathes: work under way whose end is not known.
- **Work under way** (`../examples/states/progress-bar/running.tsx`): The value as the work gives it, then its outcome in its tone. A ratio against a limit is a Meter.
