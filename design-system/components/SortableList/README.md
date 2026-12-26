# SortableList

A list put in order by hand, with the pointer, a finger or the keys: the columns of a table, the stops of a van.

**You provide** `label` (what is put in order), `value` and `onChange` (the items, in their order), or `defaultValue`; `getKey` (an item's id), `getName` (its name, for its grip); a function child that draws an item; `name` to send the order with a form; `disabled`; `className`, `itemClassName`.

```tsx
<SortableList label="Columns of the table" value={columns} onChange={setColumns}
  getKey={(column) => column.id} getName={(column) => column.name}>
  {(column) => column.name}
</SortableList>
```

- Each item is taken by its grip. It is then under the hand, a relief over the others, which make it room; let go of, it settles. `onChange` is called once, then.
- Near an edge of what it scrolls in, the list goes on by itself.
- A finger scrolls the page everywhere but on the grip, so an item may hold links and fields.
- The order is a choice, saved as any other: in a form with `name` (a value an item, its key), or in your `onChange`.
- Not for a ranking worked out from figures (`BarList`), nor to move things from one list to another.

## Accessibility

A list named by its `label`. Each grip is a button named after its item ("Move Orders"), described by what its keys do. A move is said once made: "Orders, 2 of 4". The focus stays on the grip as its item goes.

| Key | What it does |
|---|---|
| Tab, Shift+Tab | The next grip, or the one before |
| ↑, ↓ | On a grip: moves its item one place up, or down |
| Home, End | On a grip: takes its item to the start, or to the end |
| Escape | While an item is dragged: puts it back where it was |
