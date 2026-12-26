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
