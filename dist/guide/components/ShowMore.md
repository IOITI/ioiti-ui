# ShowMore

Under a list or a table that is cut short: how many are shown of how many, and a button for the others. A list cut without a word reads as all there is.

**You provide** `shown` and `total`; `onShowAll` (its button, while some are left out) and `onShowFewer` (once all are shown); the page's own words as `children` where they say more than the count ("The newest 30 of 412 days."); `controls`, the id of the list or the table it shows more of.

```tsx
<ShowMore shown={shown.length} total={days.length} controls={id} onShowAll={() => setAll(true)} onShowFewer={() => setAll(false)}>
  {all ? `All ${days.length} days.` : `The newest 30 of ${days.length} days.`}
</ShowMore>
```

- One line in `small`, `muted-foreground`, its figures in `tabular-nums`, then its button. It draws nothing where all are shown and there is no going back to fewer.
- Say which ones are shown where it matters (the newest, the longest): the count alone does not.
- A list the server cut, with no more to bring here, is a line of words and no button; in a `DataTable`, `total` says it.
- Records to page through are a `DataTable`; this is for a short list that sometimes runs long.

## Accessibility

The browser's own button: it says whether the list is shown whole (`aria-expanded`), and which list it is where `controls` names it.

## Import

```tsx
import { ShowMore } from 'ioiti-ui'
```

## Props

### ShowMore

| Prop | Type | Default | What it does |
|---|---|---|---|
| `shown` | `number` | required | How many of them are shown. |
| `total` | `number` | required | How many there are. |
| `onShowAll` | `() => void` |  | Shows them all: its button, while some are left out. |
| `onShowFewer` | `() => void` |  | Shows the first ones alone again: its button, once all are shown. |
| `children` | `ReactNode` |  | The page's own words for what is shown, in place of "30 of 412 shown." ("The newest 30 of 412 days."). |
| `controls` | `string` |  | The id of the list or the table it shows more of, which its button is then said to control. |
| `className` | `string` |  | The classes of its line. |

## Examples

Each is a file, written as an application would write it.

- **A list cut short** (`../examples/tables/show-more/list.tsx`): The first four of twelve, the count under them, and a button that shows them all, then the first ones alone again.
- **Under a table, in the page’s words** (`../examples/tables/show-more/table.tsx`): The page says which ones are shown (the newest), which the count alone does not; controls names the table the button shows more of.
