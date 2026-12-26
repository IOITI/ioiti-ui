# BarList

Things ranked by a figure, a row each: its label, its bar and the figure; a row may lead to what it counts.

**You provide** `items` (`[{ label, value, href?, tone? }]`, `tone` one of `neutral` · `success` · `warning` · `danger`), `label` (the list's name for a screen reader); `max` (the value of a full bar, the largest value otherwise), `format` (`formatNumber` by default).

```tsx
<BarList label="Returns by reason" items={[
  { label: 'Too small', value: 42, href: '/returns?reason=too-small' },
  { label: 'Not as described', value: 28 },
  { label: 'Damaged on the way', value: 17, tone: 'danger' },
]} />
```

- The bar is `foreground` at 70 % on a track of it at 10 % (the accent's `brand` with one); a tone fills it in its colour (`positive` for success, `warning`, `negative` for danger) on a track of the same at 15 %.
- A row with `href` is a link, drawn by the application's `LinkProvider`. Labels in `text-secondary`, figures in `text-primary` with `tabular-nums`; the bar itself is hidden from screen readers.
- A ranking that changes moves its rows to their new places and its bars to their new lengths, each told by its label.
- Values read against an axis, or over categories: a `BarChart`. A piece of work under way: a `ProgressBar`.

## Import

```tsx
import { BarList } from 'ioiti-ui'
```

## Props

### BarList

| Prop | Type | Default | What it does |
|---|---|---|---|
| `items` | `BarListItem[]` | required |  |
| `label` | `string` |  | The list's name for a screen reader. |
| `max` | `number` |  | The value of a full bar; the largest value otherwise. |
| `format` | `(value: number) => string` |  | Writes each figure: the provider's number by default ("1,284"; "1 284" in French). |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Ranked, with links** (`../examples/charts/bar-list/ranked.tsx`): Things ranked by a figure, a row each: its label, its bar and the figure. A row may lead to what it counts; values read against an axis are a BarChart.
- **Against a limit, in tones** (`../examples/charts/bar-list/against-a-limit.tsx`): max makes a full bar the limit rather than the largest value; a tone says which row is near it.
- **Long labels, narrow** (`../examples/charts/bar-list/narrow.tsx`): A label longer than its room ends in an ellipsis; the figure stays whole.
