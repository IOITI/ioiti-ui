# Playback

A day played again in the charts of its `ChartGroup`, what is to come faint, what happened lit as it happens.

**You provide** `from` and `to`, the period it plays; `value`, `defaultValue` and `onChange`, the moment it stands at (`null`, all of it shown); `playing` and `onPlayingChange`, for a button of your own; `duration` (the whole in 30 seconds) and `speeds` (`[1, 2, 4]`, a single one not shown); `timeZone` and `formatTime` for its words. It stands in the `ChartGroup` of what it plays.

```tsx
<ChartGroup className="grid gap-5">
  <Playback from={opens} to={closes} />
  <LineChart aria-label="Parcels on the road" data={day} series={PARCELS} />
</ChartGroup>
```

- It never starts by itself, and at its end all of the day is shown again.
- `LineChart`, `FanChart` and `CandlestickChart` follow it, their scale the whole day's; so do the rows that say when they are of (`moment`). The page's own figures follow with `usePlayedMoment()`.
- Given another period (`from`, `to`: the next day, a trade of this one), it shows all of it, unless the moment it stood at is in it.
- Put it over the charts it plays, as wide as they are.
- For a stretch of the day to look at, not one to watch go by, choose it in a chart (`defaultSpan` on the group).

## Accessibility

A group named "Playback": a button (Play, then Pause), a handle and a choice of speeds. The handle is the browser's range input, and says its moment in words. As the day plays nothing is said: it is once it is paused. With motion reduced, it goes from one point of the charts to the next.

| Key | What it does |
|---|---|
| →, ← | On the handle: the next point of the finest chart, or the one before (↑ and ↓ too) |
| Page Up, Page Down | On the handle: a tenth of the period later, or earlier |
| Home, End | On the handle: the start of the period; its end, all of it shown |
| Space | On the handle or on the button: plays, or pauses |
