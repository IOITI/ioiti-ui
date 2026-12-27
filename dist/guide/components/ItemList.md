# ItemList

A list the reader adds to and takes from, in your own markup: the rows of a form, rules, files.

**You provide** its items, one element each, with a `key` of its own (its id, never its place); `aria-label`; `as` (`ul` by default · `ol` · `div` · `dl`); `className` for what is between them; `removal`, from `useRemoval`, where a removal can be undone.

```tsx
<ItemList aria-label="Who hears of a late order" className="space-y-2">
  {rows.map((row) => <li key={row.id}>…</li>)}
</ItemList>
```

- An item that comes fades in as the others make it room; one that goes fades where it was as they close up, and the list glides to its height. The list is as it is now from the first moment: only its drawing takes time.
- It draws nothing of its own: no border, no space, no class.
- What the reader did is no news: nothing is marked, but an item that Undo brings back, for a moment.
- More than 40 items, or more than six that come together, are drawn at once.
- A list that changes by itself is a `LiveList`; one put in order by hand, a `SortableList`; rows in columns, a `Table`.

## Accessibility

A list, named by its `aria-label`. The focus of an item that goes is given to the same control of the one that takes its place, or of the last one. The controls in it, and their names ("Remove address 2"), are yours.

## Import

```tsx
import { ItemList } from 'ioiti-ui'
```

## Props

### ItemList

| Prop | Type | Default | What it does |
|---|---|---|---|
| `as` | `div` · `dl` · `ol` · `ul` | `'ul'` | The element it is: a `ul` by default, a `div` where its items are no list items (the rows of a form). |
| `children` | `RoomProps['children']` | required | Its items, an element each, with a `key` of its own: its id, never its place. |
| `removal` | `RemovalState` |  | What `useRemoval` gives: an item that Undo brings back is marked in its place. |
| `ref` | `Ref<HTMLElement>` |  | Its element. |

## Examples

Each is a file, written as an application would write it.

- **The rows of a form** (`../examples/forms/item-list/rows-of-a-form.tsx`): One more fades in as the others make it room, one removed fades where it was; the focus goes to the one in its place. The markup and the spacing are yours.
- **Removed, with the time to undo** (`../examples/forms/item-list/with-undo.tsx`): useRemoval takes the rule off at once and offers to undo it: back in its place, it is marked for a moment.
