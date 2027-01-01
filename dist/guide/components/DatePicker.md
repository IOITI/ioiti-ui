# DatePicker

A day (`DatePicker`) or a range (`DateRangePicker`) from a field and its calendar.

**You provide** `value`, `onChange`, `locale` and `weekStartsOn` where they differ from IoitiProvider's, `minDate` / `maxDate`; `aria-label` (or a `Field` or a `FormItem` around it, or `id` for its `htmlFor`), `error`. In a form: `name`, the day sent as a date field sends it (`yyyy-mm-dd`, empty while none is chosen); a range's first day, then its last, under the same name. `ref` (its button), `aria-labelledby`, `aria-describedby`, `aria-invalid`, as a native control takes them.

```tsx
<DateRangePicker value={range} onChange={setRange} />
```

- Weeks start on the locale's day and days are written as it writes them: IoitiProvider's (Monday and 14 Oct 2026 in en-GB, the default; « 14 oct. 2026 » in French).
- The day chosen is filled with `primary` (the accent's `brand` with one); today is marked, not filled.
- The calendar opens over the page, beside its field. A calendar always in sight is a `Calendar`; the ranges a page is filtered by, a `DateRangeFilter`.

## Accessibility

Its button is named by its label and the day it shows, and says it opens a dialog, and whether it is open. The calendar is that dialog ("Choose date"), not modal, holding a `Calendar`: each day named in full ("Friday, 20 November 2026"), today and the day chosen said so, the month said as it changes.

| Key | What it does |
|---|---|
| Enter, Space | On its button: opens the calendar, the focus on the day chosen (today, while none is) |
| ←, → | The day before, the next |
| ↑, ↓ | The same day a week before, a week after |
| Home, End | The first day of the week, the last |
| Page Up, Page Down | The same day a month before, a month after; a year with Shift |
| Enter, Space | Chooses the day, closes the calendar, the focus back on its button; a range closes once its last day is chosen |
| Tab, Shift+Tab | Between the days and the month's buttons; past them, closes the calendar, the focus back on its button |
| Escape | Closes it without a change, the focus back on its button |

## Import

```tsx
import { DatePicker, DateRangePicker } from 'ioiti-ui'
```

## Props

### DatePicker

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `Date \| null` |  |  |
| `defaultValue` | `Date \| null` | `null` |  |
| `onChange` | `(date: Date \| null) => void` |  |  |
| `placeholder` | `string` |  | What its button says while no day is chosen: "Pick a date" by default, in the provider's words (`date.datePlaceholder`). |
| `align` | `start` · `end` |  |  |
| `side` | `bottom` · `top` · `auto` |  |  |
| `disabled` | `boolean` |  |  |
| `className` | `string` |  |  |
| `name` | `string` |  | The name its day is sent under with a form (a hidden input), as a date field sends it: `yyyy-mm-dd`, empty while none is chosen. |
| `defaultMonth` | `Date` |  |  |
| `minDate` | `Date` |  |  |
| `maxDate` | `Date` |  |  |
| `isDateDisabled` | `(date: Date) => boolean` |  |  |
| `weekStartsOn` | `0` · `1` · `2` · `3` · `4` · `5` · `6` |  | The day the weeks start on (0 Sunday, 1 Monday … 6 Saturday): IoitiProvider's by default, its locale's (Monday in en-GB). |
| `locale` | `string` |  | The locale its month and days are written in (a picker's button too): IoitiProvider's by default (en-GB outside one). |
| `id` | `string` |  | The trigger's id, for a `<label htmlFor>` (a Field's `htmlFor`); in a FormItem, the item's. |
| `aria-label` | `string` |  | Its name, where no label names it. |
| `aria-labelledby` | `string` |  | The id of what names it. A Field's label names it without it. |
| `aria-describedby` | `string` |  | Read out with it: what a Field around it says under it (its description, its error). |
| `aria-invalid` | `boolean \| "true" \| "false"` |  | Marked invalid, as a Field with an error marks it: drawn as `error`. |
| `error` | `boolean` |  | The date chosen is wrong (or missing): the trigger's border in the error's colour, and said. |
| `ref` | `Ref<HTMLButtonElement>` |  | Its trigger (the button that shows the day), to focus it. |

### DateRangePicker

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `DateRange` |  |  |
| `defaultValue` | `DateRange` | `{ from: null, to: null }` |  |
| `onChange` | `(range: DateRange) => void` |  |  |
| `placeholder` | `string` |  | What its button says while no range is chosen: "Pick a range" by default, in the provider's words (`date.rangePlaceholder`). |
| `align` | `start` · `end` |  |  |
| `side` | `bottom` · `top` · `auto` |  |  |
| `disabled` | `boolean` |  |  |
| `className` | `string` |  |  |
| `name` | `string` |  | The name its range is sent under with a form: two values, its first day then its last (`yyyy-mm-dd`, empty while not chosen), a hidden input each with this name. |
| `defaultMonth` | `Date` |  |  |
| `minDate` | `Date` |  |  |
| `maxDate` | `Date` |  |  |
| `isDateDisabled` | `(date: Date) => boolean` |  |  |
| `weekStartsOn` | `0` · `1` · `2` · `3` · `4` · `5` · `6` |  | The day the weeks start on (0 Sunday, 1 Monday … 6 Saturday): IoitiProvider's by default, its locale's (Monday in en-GB). |
| `locale` | `string` |  | The locale its month and days are written in (a picker's button too): IoitiProvider's by default (en-GB outside one). |
| `id` | `string` |  | The trigger's id, for a `<label htmlFor>` (a Field's `htmlFor`); in a FormItem, the item's. |
| `aria-label` | `string` |  | Its name, where no label names it. |
| `aria-labelledby` | `string` |  | The id of what names it. A Field's label names it without it. |
| `aria-describedby` | `string` |  | Read out with it: what a Field around it says under it (its description, its error). |
| `aria-invalid` | `boolean \| "true" \| "false"` |  | Marked invalid, as a Field with an error marks it: drawn as `error`. |
| `error` | `boolean` |  | The date chosen is wrong (or missing): the trigger's border in the error's colour, and said. |
| `ref` | `Ref<HTMLButtonElement>` |  | Its trigger (the button that shows the day), to focus it. |

## Examples

Each is a file, written as an application would write it.

- **A day from a field** (`../examples/dates/date-picker/day.tsx`): In a Field, as any control: the field says the day as its locale writes it, its calendar opens over the page under it, the focus on the day to choose. Empty, its placeholder says what is asked; a day that cannot be is an error.
- **A range from a field** (`../examples/dates/date-picker/range.tsx`): DateRangePicker: two presses in its calendar, the range written in the field; rangeParams gives its days for an API.
- **Bounded, or disabled** (`../examples/dates/date-picker/limits.tsx`): Only the days that can be chosen are offered: weekdays, between a first and a last day. Disabled, its range stays readable.
