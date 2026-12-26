# Calendar

A month of days to choose a day or a range from, always open: in a panel or beside a list, where a `DatePicker`'s field would hide it.

**You provide** `mode` (`single` by default · `range`), `value` / `defaultValue`, `onChange` (a `Date` or `null`; in `range`, a `DateRange`, `{ from, to }`); `locale` and `weekStartsOn` where they differ from IoitiProvider's (en-GB and Monday by default); `defaultMonth` (the month shown first); `minDate` / `maxDate` and `isDateDisabled(day)` for the days that cannot be chosen.

```tsx
<Calendar mode="range" value={range} onChange={setRange} />
```

- In `range`, a first press sets the start and a second the end, the days between filled as the pointer moves.
- The day chosen is filled with `primary` (the accent's `brand` with one); today is marked, not filled. The months past `minDate` and `maxDate` cannot be reached.
- A range is a band a week, which grows to the day chosen; under the pointer it follows at once.

## Accessibility

A grid named by its month ("November 2026"), the month's name said as it changes; each day a button named in full ("Friday, 20 November 2026"), today said current, the day or the days chosen said selected, a day that cannot be chosen said dimmed. The grid is one stop of the keyboard, on the day chosen (today, while none is); the keys stop at `minDate` and `maxDate`. The months before and after are buttons of their own.

| Key | What it does |
|---|---|
| ←, → | The day before, the next |
| ↑, ↓ | The same day a week before, a week after |
| Home, End | The first day of the week (the locale's), the last |
| Page Up, Page Down | The same day a month before, a month after |
| Shift+Page Up, Shift+Page Down | The same day a year before, a year after |
| Enter, Space | Chooses the day; in `range`, the first its start, the second its end |

## Import

```tsx
import { Calendar } from 'ioiti-ui'
```

## Props

### Calendar

| Prop | Type | Default | What it does |
|---|---|---|---|
| `mode` | `single` · `range` |  |  |
| `value` | `Date \| null \| DateRange` |  |  |
| `defaultValue` | `Date \| null \| DateRange` |  |  |
| `onChange` | `((date: Date \| null) => void) \| ((range: DateRange) => void)` |  |  |
| `defaultMonth` | `Date` |  |  |
| `minDate` | `Date` |  |  |
| `maxDate` | `Date` |  |  |
| `isDateDisabled` | `(date: Date) => boolean` |  |  |
| `weekStartsOn` | `0` · `1` · `2` · `3` · `4` · `5` · `6` |  | The day the weeks start on (0 Sunday, 1 Monday … 6 Saturday): IoitiProvider's by default, its locale's (Monday in en-GB). |
| `locale` | `string` |  | The locale its month and days are written in (a picker's button too): IoitiProvider's by default (en-GB outside one). |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **One day** (`../examples/dates/calendar/single.tsx`): A month of days to choose one from, always open: the arrows move by a day, Page Up and Down by a month. Today is marked, not filled.
- **A range of days** (`../examples/dates/calendar/range.tsx`): mode="range": a first press sets its start, a second its end, the days between filled as the pointer moves.
- **Days that cannot be chosen** (`../examples/dates/calendar/limits.tsx`): The days before and after the ones offered (minDate, maxDate), and those a rule leaves out (isDateDisabled): no delivery on a weekend.
