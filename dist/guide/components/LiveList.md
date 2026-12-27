# LiveList

A list whose items come and go by themselves, each change seen: one that comes is marked for a moment, the others glide to their new place, one that leaves fades first.

**You provide** its items, each a `LiveListItem` with its id for a `key`; `aria-label` (every list is named); a `key` of the list's own where the page shows one of several (a filter, a day).

```tsx
<LiveList aria-label="Latest orders">
  {orders.slice(0, 5).map((o) => <LiveListItem key={o.id}>{o.customer}</LiveListItem>)}
</LiveList>
```

- For what the page did not ask for just then: an answer of the server it polls, an event it hears. Rows in columns are a `Table` whose `TableBody` is `live`, or a `DataTable` made `live`, which move and mark the same.
- The mark is the ground of a hovered row and, at its start, a 2px bar of the accent (`foreground` in the neutral look). It holds for a second, then fades. It says "this came by itself", never that a thing is chosen or matters more.
- What the reader asks for is no news, and is drawn at once: the answer to another question (other days), which the `QueryState` around the list knows; a list with another `key`, where the page itself chooses among its items (a filter). So is one where fewer than half of the items were there before.
- `removal`, from `useRemoval`, marks an item that Undo brings back.
- `moment` on an item, in a `ChartGroup`: it is read with the charts there, and lit while they are read at its moment.
- A key is the item's id, never its place: by its place, the last one would be marked when another comes first.
- In a list cut short, an item that comes takes the oldest one's room. As one leaves, what fills the end was there already: it is not marked.
- The mark goes 12px past the text on each side, in the padding of what holds the list. An item with a padding of its own keeps it in: `[--mark-reach:0px]`.
- Nothing is said to a screen reader: a list that polls would talk all day. What someone must hear of is a toast, or a notification. While its tab is hidden, a mark waits.

## Import

```tsx
import { LiveList, LiveListItem } from 'ioiti-ui'
```

## Props

### LiveList

| Prop | Type | Default | What it does |
|---|---|---|---|
| `removal` | `RemovalState` |  | What `useRemoval` gives: an item that Undo brings back is marked in its place. An item's `key` is its own. |

And what a `<ul>` takes.

### LiveListItem

| Prop | Type | Default | What it does |
|---|---|---|---|
| `moment` | `RowMoment \| null` |  | When it is of, for the charts of the `ChartGroup` around it: pointing at the item, or the focus in it, reads that moment in them, and a chart read there lights the item. A moment, or `{ from, to }`, how long it lasted (`to: null`, it still does). |

And what a `<li>` takes.

## Examples

Each is a file, written as an application would write it.

- **The latest, as they come** (`../examples/tables/live-list/arrivals.tsx`): An item that comes is marked for a moment, on the ground of a hovered row with a bar at its start; the others glide to make it room, and the oldest one goes.
- **What leaves** (`../examples/tables/live-list/leaving.tsx`): It fades where it is, then the others close up.
- **What the reader asks for is no news** (`../examples/tables/live-list/chosen.tsx`): A key for each list the page shows: another filter is another list, drawn at once and marked nowhere.
