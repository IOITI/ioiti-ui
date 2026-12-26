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
- The rows beside the charts are read with them once they say when they are of: `moment` on a `TableRow` or a `LiveListItem`, `rowMoment` on a `DataTable`. Pointing at a row reads its moment in the charts; reading a chart lights every row of that point (half a step on each side, or all a candle holds) on the ground of a hovered row. `{ from, to }` is how long a thing lasted (`to: null`, it still does): its row is lit all along.
- Under a chart of days, a row's moment is its day, as the chart has it, not the minute it was made in.
- A row that lights up never scrolls the page: put a short table beside its chart, or under it, in sight of it.

## Accessibility

It has no role and no stop of its own: each chart keeps its own, its name and its table of figures. The keys read a moment in the chart that has the focus, and the others show theirs, for the eye. A row is read by the keys through what it holds: give it the link or the button that leads to its record. A row that lights up is for the eye alone: it says its moment in its own cells, and a chart's figures are in its table.

| Key | What it does |
|---|---|
| →, ← | In a chart: the next moment, or the one before, in every chart |
| Shift+→, Shift+← | In a `LineChart`: extends a stretch, which Enter shows in every one |
| Escape | Gives up the stretch being extended, then the moment read, then the stretch shown |
| Tab | Onto a control in a row: reads the row's moment in every chart |
