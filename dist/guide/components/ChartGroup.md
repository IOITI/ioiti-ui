# ChartGroup

Charts over the same time, read together: the moment pointed at in one is read in all of them.

**You provide** the charts as `children`, with whatever stands among them; `className` for their layout; `span` and `onSpanChange`, or `defaultSpan`, where a stretch of time can be chosen (`null` for the whole). To play it again, a `Playback` among them: `from` and `to`, the period; `value`, `defaultValue` and `onChange`, the moment it stands at (`null`, all of it shown); `playing` and `onPlayingChange`; `duration` (the whole in 30 seconds) and `speeds` (`[1, 2, 4]`); `timeZone`, `formatTime`.

```tsx
<ChartGroup defaultSpan={null} className="grid gap-6">
  <LineChart aria-label="Visits an hour" data={hours} series={VISITS} />
  <LineChart aria-label="Delay of an answer" data={hours} series={DELAY} />
</ChartGroup>
```

- For `LineChart`, `FanChart` and `CandlestickChart`: each shows its line, its dots and its figures at that moment. A chart with no point within half a step of it shows nothing, rather than a figure of another moment.
- A stretch chosen in one `LineChart` is chosen in all, each value axis fitting what is then in sight. The candles keep their own view.
- One `LineChart` with an `overview`, the last of them, leads them all where the group has a stretch (`defaultSpan={null}` is enough): the window held in its strip moves every line chart at once, and the group's `onSpanChange` is told as it is let go of.
- Give the charts the same width and the same start: a moment is then at the same place in each, and the eye goes straight down.
- Two measures of different scales are two charts in a group, never two axes in one.
- The rows beside the charts are read with them once they say when they are of: `moment` on a `TableRow` or a `LiveListItem`, `rowMoment` on a `DataTable`. Pointing at a row reads its moment in the charts; reading a chart lights every row of that point (half a step on each side, or all a candle holds) on the ground of a hovered row. `{ from, to }` is how long a thing lasted (`to: null`, it still does): its row is lit all along.
- Under a chart of days, a row's moment is its day, as the chart has it, not the minute it was made in.
- A row that lights up never scrolls the page: put a short table beside its chart, or under it, in sight of it.

## A day played again

A `Playback` in the group plays it from one moment to another: what is to come is faint in the charts, a line and dots go along them, and a row that says when it is of is lit as it happens.

```tsx
<ChartGroup className="grid gap-5">
  <Playback from={opens} to={closes} />
  <LineChart aria-label="Parcels on the road" data={day} series={PARCELS} />
  <Delivered />
</ChartGroup>
```

- It never starts by itself: its button plays it, its handle goes to any moment, and at its end all of the day is shown again.
- The scale stays the whole day's: the lines are where they were, and only the moment moves.
- The page's own figures follow with `usePlayedMoment()`: the moment, or `null` while all of it is shown, four times a second at most. Read it in a component of its own (`Delivered` here), the only one drawn again as the day goes by.
- `onChange` is told where it stands once it is let go of, paused or at its end, never as it plays.
- What a reader points at goes before what is played: its figures are read and its rows lit, and the day goes on.
- With motion reduced it goes from one point of the charts to the next.
- Over a `FanChart`, `from` and `to` are steps, and `formatTime` says one in words ("Day 12").

## Accessibility

It has no role and no stop of its own: each chart keeps its own, its name and its table of figures. The keys read a moment in the chart that has the focus, and the others show theirs, for the eye. A row is read by the keys through what it holds: give it the link or the button that leads to its record. A row that lights up is for the eye alone: it says its moment in its own cells, and a chart's figures are in its table.

A `Playback` is a group of its own name: a button (Play, then Pause), a handle and a choice of speeds. The handle is the browser's range input, and says its moment in words. As the day plays nothing is said: it is once it is paused.

| Key | What it does |
|---|---|
| →, ← | In a chart: the next moment, or the one before, in every chart |
| Shift+→, Shift+← | In a `LineChart`: extends a stretch, which Enter shows in every one |
| Escape | Gives up the stretch being extended, then the moment read, then the stretch shown |
| Tab | Onto a control in a row: reads the row's moment in every chart |
| →, ← | On the handle of a `Playback`: the next point of its finest chart, or the one before (↑ and ↓ too) |
| Page Up, Page Down | On the handle: a tenth of the period later, or earlier |
| Home, End | On the handle: the start of the period; its end, all of it shown |
| Space | On the handle or on the button: plays, or pauses |

## Import

```tsx
import { ChartGroup, Playback } from 'ioiti-ui'
```

## Props

### ChartGroup

| Prop | Type | Default | What it does |
|---|---|---|---|
| `span` | `ChartSpan \| null` |  | The stretch of time every `LineChart` in it shows; `null` for all they have. |
| `defaultSpan` | `ChartSpan \| null` |  | The one they show first, left to the group: `null` for all, and one can be chosen. |
| `onSpanChange` | `(span: ChartSpan \| null) => void` |  | Told of the stretch chosen in one of them, `null` once the whole is back. |
| `children` | `ReactNode` | required | The charts, their rows (`moment`), a `Playback` and whatever stands among them. |

And what a `<div>` takes.

### Playback

| Prop | Type | Default | What it does |
|---|---|---|---|
| `from` | `Moment` | required | The first moment it plays (milliseconds, a `Date` or an ISO string): the opening of a day. A step, over a `FanChart`. |
| `to` | `Moment` | required | The last one, once which all of it is shown again. |
| `value` | `number \| null` |  | The moment it stands at, in milliseconds; `null` for all of it shown. |
| `defaultValue` | `number \| null` | `null` | The moment it stands at first, left to it: all of it is shown by default (`null`). |
| `onChange` | `(value: number \| null) => void` |  | Told of the moment it stands at, once it is let go of, paused, or played to its end (`null`). Never as it plays: `usePlayedMoment` says it then. |
| `playing` | `boolean` |  | Whether it plays, held by the page: another button of yours. It never starts by itself. |
| `onPlayingChange` | `(playing: boolean) => void` |  | Told as it starts and as it stops, by its button, a key or its end. |
| `duration` | `number` | `30_000` | How long the whole takes, in milliseconds, at its own speed (1): thirty seconds by default. |
| `speeds` | `number[]` | `SPEEDS` | The speeds to choose from, times its own; a single one is not shown. |
| `timeZone` | `string` | `'UTC'` | The time zone the moments are read in. |
| `formatTime` | `(t: number) => string` |  | The moment in words: by default the time of day within a day, the day where `from` and `to` are whole days apart, else both. Over a `FanChart`, give it the words of a step. |
| `aria-label` | `string` |  | Its name for a screen reader: "Playback" by default. |
| `className` | `string` |  | Its layout: it is as wide as the room it has, its speeds under it where that is narrow. |
| `id` | `string` |  | The handle's id (its range input). |
| `ref` | `Ref<HTMLInputElement>` |  | The handle (its range input), to focus it. |

## Examples

Each is a file, written as an application would write it.

- **Three measures of one server** (`../examples/charts/chart-group/read-together.tsx`): Point at one: the same hour is read in the three. Drag across one, and the three show that stretch; a double click, or the button, gives the whole back.
- **A share, and how much of it was held** (`../examples/charts/chart-group/with-candles.tsx`): The bar under the pointer and the line under it are read together, whichever one is pointed at.
- **A chart, and the rows under it** (`../examples/charts/chart-group/with-its-rows.tsx`): Point at a row: its moment is read in the chart. Read the chart: the rows of that moment are lit, an incident for as long as it lasted.
- **A day, played again** (`../examples/charts/chart-group/a-day-played.tsx`): Play it: what is to come is faint, each round is lit while its van is out, and the figure says what was delivered by then. Its handle goes to any moment.
