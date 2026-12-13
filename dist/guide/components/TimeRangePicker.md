# TimeRangePicker

A range of time as people say it ("Last 24 hours", "Today"), which stays true as time goes by: chosen in two clicks or its ends set one by one, and refreshed by a press or on a timer (`AutoRefresh`, also alone beside a page's title).

**You provide** for `TimeRangePicker`: `value` / `defaultValue` / `onChange` (`{ from, to }`, each `now`, `now` moved and rounded as `now-15m` or `now/d`, or an ISO moment), `onRefresh` (on Refresh, on each new range, and on the timer), `loading`; `commonlyUsed` (`[{ label, range }]`, in place of the usual ones), `refresh` with `onRefreshChange` (`{ interval, paused }`, in ms), `locale` and `weekStartsOn` where they differ from IoitiProvider's (en-GB and Monday by default), whose words and clock it takes. Its name: a `Field` or a `FormItem` around it, else `aria-label` / `aria-labelledby`. In a form: `name`, its start then its end sent under it, as `value` writes them. `id`, `ref` (the group of its buttons), `aria-describedby`, `aria-invalid` (its frame in `negative`). For `AutoRefresh`: `value`, `onChange`, `onRefresh`.

```tsx
<TimeRangePicker value={range} onChange={setRange} onRefresh={load} loading={loading}
  refresh={refresh} onRefreshChange={setRefresh} />
<AutoRefresh value={every} onChange={setEvery} onRefresh={reload} />
```

- The calendar button opens the quick select (Last or Next so many units, the ranges commonly used, those recently used, refreshing every so often); the range opens its two ends (a moment, a time from now, now), applied with Update.
- `resolveTimeRange(range)` gives the dates it stands for now; `formatTimeRange(range)` says it in words.
- The timer waits while the page's tab is hidden, and starts again when it is back. `AutoRefresh` says how often ("Every 30 s", "Off"), its icon turning while it runs.
- A range of whole days, for a report, is a `DateRangeFilter`.

## Accessibility

A group named by its label: the quick select's button ("Quick select"), the range (a button that shows its start and its end, each then a button of its own), then Refresh or Update. The quick select and each end open a `Popover`, a dialog named by what it sets ("The start of the range"); an end's has tabs (Absolute, Relative, Now) over its `Calendar` and its fields. `AutoRefresh` is a button named by how often it refreshes ("Every 30 s"), its fields in a `Popover` too.

| Key | What it does |
|---|---|
| Enter, Space | On a button: opens its panel, the focus on its first control |
| Tab, Shift+Tab | Through a panel's controls; past its ends, closes it, the focus back on its button |
| ←, → | On an end's tabs: the tab before, the next, chosen at once |
| ←, →, ↑, ↓, Page Up, Page Down | In the calendar: as in a `Calendar` |
| Escape | Closes a panel, the focus back on its button |

## Import

```tsx
import { TimeRangePicker, AutoRefresh } from 'ioiti-ui'
```

## Props

### TimeRangePicker

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `TimeRange` |  | The range applied: each end `now`, `now` moved and rounded (`now-15m`, `now/d`), or an ISO moment. |
| `defaultValue` | `TimeRange` | `{ from: 'now-15m', to: 'now' }` |  |
| `onChange` | `(range: TimeRange) => void` |  | A new range applied (quick select, a range commonly used, or Update). |
| `onRefresh` | `(range: TimeRange) => void` |  | Asked for fresh data: on Refresh, on each new range, and on the timer where there is one. |
| `loading` | `boolean` | `false` | Data is on its way: Refresh shows it. |
| `commonlyUsed` | `CommonRange[]` |  | The ranges offered at once, in place of the usual ones: today, this week, the last 15 and 30 minutes, hour, 24 hours, 7, 30 and 90 days, and year, each named as `formatTimeRange` names it, in the provider's words. |
| `refresh` | `RefreshSettings` |  | Refreshing on a timer: shown in the quick select when given with `onRefreshChange`. |
| `onRefreshChange` | `(settings: RefreshSettings) => void` |  |  |
| `locale` | `string` |  | The locale its moments and its calendar are written in: the provider's by default (IoitiProvider's; en-GB outside one). |
| `weekStartsOn` | `0` · `1` · `2` · `3` · `4` · `5` · `6` |  | The day its weeks start on (0 Sunday, 1 Monday … 6 Saturday): its calendar's first column, and the start of a week a range is rounded to (`now/w`). The provider's by default (its locale's: Monday in en-GB, Sunday in en-US). |
| `className` | `string` |  |  |
| `id` | `string` |  | The group's id (what holds its buttons), for a `<label htmlFor>`; in a FormItem, the item's. |
| `name` | `string` |  | The name its range is sent under with a form: two values, its start then its end, as `value` writes them (`now-15m`, `now`, an ISO moment), a hidden input each with this name. |
| `aria-label` | `string` |  | The group's name: what the range is for ("Period of the logs"). |
| `aria-labelledby` | `string` |  | The id of what names the group: a heading. A Field's label names it without it. |
| `aria-describedby` | `string` |  | Read out with it: what a Field around it says under it (its description, its error). |
| `aria-invalid` | `boolean \| 'true' \| 'false'` |  | Marked invalid, as a Field with an error marks it: its frame in the negative colour. |
| `ref` | `Ref<HTMLDivElement>` |  | The group (its outermost element), which holds its buttons. |

### AutoRefresh

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `RefreshSettings` | required | How often, and whether it is stopped. |
| `onChange` | `(settings: RefreshSettings) => void` | required |  |
| `onRefresh` | `() => void` | required | Called each time it is due. |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **A range that stays true** (`../examples/dates/time-range-picker/refreshed.tsx`): A range of time as people say it, which stays true as time goes by: chosen in two clicks or its ends set one by one, applied with Update; refreshed by a press or on a timer, which waits while the page’s tab is hidden.
- **Ranges of the page’s own** (`../examples/dates/time-range-picker/commonly-used.tsx`): commonlyUsed puts the ranges a page is read over first: a shift, a working week. formatTimeRange says the range in words.
- **AutoRefresh alone** (`../examples/dates/time-range-picker/auto-refresh.tsx`): Beside a page’s title: how often the page is refreshed, its icon turning while it runs, off until it is started.
