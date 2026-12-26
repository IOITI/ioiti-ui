# ChartGroup

Charts over the same time, read together: the moment pointed at in one is read in all of them.

**You provide** the charts as `children`, with whatever stands among them; `className` for their layout; `span` and `onSpanChange`, or `defaultSpan`, where a stretch of time can be chosen (`null` for the whole).

```tsx
<ChartGroup defaultSpan={null} className="grid gap-6">
  <LineChart aria-label="Visits an hour" data={hours} series={VISITS} />
  <LineChart aria-label="Delay of an answer" data={hours} series={DELAY} />
</ChartGroup>
```

- For `LineChart`, `FanChart` and `CandlestickChart`: each shows its line, its dots and its figures at that moment. A chart with no point within half a step of it shows nothing, rather than a figure of another moment.
- A stretch chosen in one `LineChart` is chosen in all, each value axis fitting what is then in sight. The candles keep their own view.
- Give the charts the same width and the same start: a moment is then at the same place in each, and the eye goes straight down.
- Two measures of different scales are two charts in a group, never two axes in one.

## Accessibility

It has no role and no stop of its own: each chart keeps its own, its name and its table of figures. The keys read a moment in the chart that has the focus, and the others show theirs, for the eye.

| Key | What it does |
|---|---|
| →, ← | In a chart: the next moment, or the one before, in every chart |
| Shift+→, Shift+← | In a `LineChart`: extends a stretch, which Enter shows in every one |
| Escape | Gives up the stretch being extended, then the moment read, then the stretch shown |

## Import

```tsx
import { ChartGroup } from 'ioiti-ui'
```

## Props

### ChartGroup

| Prop | Type | Default | What it does |
|---|---|---|---|
| `span` | `ChartSpan \| null` |  | The stretch of time every `LineChart` in it shows; `null` for all they have. |
| `defaultSpan` | `ChartSpan \| null` |  | The one they show first, left to the group: `null` for all, and one can be chosen. |
| `onSpanChange` | `(span: ChartSpan \| null) => void` |  | Told of the stretch chosen in one of them, `null` once the whole is back. |
| `children` | `ReactNode` | required | The charts, and whatever stands among them. |

And what a `<div>` takes.

## Examples

Each is a file, written as an application would write it.

- **Three measures of one server** (`../examples/charts/chart-group/read-together.tsx`): Point at one: the same hour is read in the three. Drag across one, and the three show that stretch; a double click, or the button, gives the whole back.
- **A share, and how much of it was held** (`../examples/charts/chart-group/with-candles.tsx`): The bar under the pointer and the line under it are read together, whichever one is pointed at.
