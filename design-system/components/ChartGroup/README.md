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
