# Table

The plain table of the pages: `Table`, `TableHead`, `TableBody`, `TableFoot`, `TableRow`, `TableHeaderCell`, `TableCell`, in four densities.

**You provide** `aria-label` (every table is named), the rows; `density="dense"` for figures side by side (`regular` is the default, for records in a panel; `compact`, the same in `small`, only for a screen of data that asks for it); `density="tight"` for a long list of figures a page folds away; `numeric` on the cells of figures; `TableFoot` for the totals; `maxHeight` for a frame no taller than that; `live` on `TableBody` where its rows come and go by themselves.

```tsx
<Table aria-label="Latest orders">
  <TableHead><TableRow><TableHeaderCell>Order</TableHeaderCell><TableHeaderCell numeric>Amount</TableHeaderCell></TableRow></TableHead>
  <TableBody>{orders.map((o) => <TableRow key={o.id}><TableCell className="font-mono">{o.id}</TableCell><TableCell numeric>{formatMoney(o.amount)}</TableCell></TableRow>)}</TableBody>
</Table>
```

- The rows in `body` (14px), the head in `small`, `muted-foreground`. Figures go right, in `tabular-nums`; ids in `mono`.
- Rows are apart by `border` at 40%. Wider than the page, a table scrolls sideways in its own frame, and fades out over 24px on the side where there is more. Its first column stays in sight meanwhile, the others going under it, where it takes no more than three fifths of the frame: it is what a row is read by, so it holds the row's name, and a short one. Sorting, filters and pages: `DataTable`.
- Nothing to show: an `EmptyState` across its columns (`density="compact"`).
- `tight` is `regular` in rows half as tall, a line above each: for figures read down a column (a chart's, in a `Disclosure`), not for records.
- Totals go in a `TableFoot`, under a full line of `border` and in `medium`: its row named by its first cell, a `TableHeaderCell`.
- A long list in a panel takes `maxHeight`: its rows scroll in the frame, under headings that stay in sight on the panel's own colour. In a panel inside another, the headings show as a faint band. A list cut short instead is a `ShowMore` under it.
- A page that polls its server makes its rows `live`, on `TableBody`: one that comes is marked for a moment, the others glide, one that leaves fades first. Each row has its id for a `key`. What the reader asks for is no news: the `QueryState` around the table knows the answer to another question (other days); the body takes a `key` for each list the page makes itself (a filter of its rows).
- Beside charts, in their `ChartGroup`, a row with a `moment` is read with them: pointing at it reads its moment there, and a chart read lights its rows.
- Its frame is a stop of the keyboard while it scrolls, sideways or down, and holds no control: a region named as the table is.

## Import

```tsx
import { Table, TableHead, TableBody, TableFoot, TableRow, TableHeaderCell, TableCell } from 'ioiti-ui'
```

## Props

### Table

| Prop | Type | Default | What it does |
|---|---|---|---|
| `density` | `regular` · `compact` · `dense` · `tight` | `'regular'` |  |
| `wrapperClassName` | `string` |  | The classes of the frame that scrolls sideways (`hidden sm:block`). |
| `maxHeight` | `number \| string` |  | A frame no taller than this (a number of pixels, or a length: `16rem`): its rows scroll in it, under headings that stay in sight. For a long list in a panel, which would push the rest of the page down. |

And what a `<table>` takes.

### TableHead

It takes what a `<thead>` takes.

### TableBody

| Prop | Type | Default | What it does |
|---|---|---|---|
| `live` | `boolean` | `false` | Its rows come and go by themselves, as the page polls its server: one that comes is marked for a moment, the others glide to their new place, one that leaves fades first. Each row a child of its own, with a `key` that is its id. What the reader asked for is no news: a `QueryState` around it knows the answer to another question (other days), and the body takes a `key` for each list the page makes itself (a filter of its rows). |
| `removal` | `RemovalState` |  | What `useRemoval` gives: a row removed fades and the others close up, one that Undo brings back is marked in its place. Any other change of the rows is made at once, unless they are `live`. A row's `key` is its item's. |

And what a `<tbody>` takes.

### TableFoot

It takes what a `<tfoot>` takes.

### TableRow

| Prop | Type | Default | What it does |
|---|---|---|---|
| `moment` | `RowMoment \| null` |  | When it is of, for the charts of the `ChartGroup` around it: pointing at the row, or the focus in it, reads that moment in them, and a chart read there lights the row. A moment, or `{ from, to }`, how long it lasted (`to: null`, it still does); under a chart of days, its day. |

And what a `<tr>` takes.

### TableHeaderCell

| Prop | Type | Default | What it does |
|---|---|---|---|
| `numeric` | `boolean` | `false` | A figure: on the right, in digits of one width, so that a column of them lines up. |
| `children` | `ReactNode` |  |  |

And what a `<th>` takes.

### TableCell

| Prop | Type | Default | What it does |
|---|---|---|---|
| `numeric` | `boolean` | `false` | A figure: on the right, in digits of one width, so that a column of them lines up. |
| `children` | `ReactNode` |  |  |

And what a `<td>` takes.

## Examples

Each is a file, written as an application would write it.

- **Records in a panel** (`../examples/tables/table/records.tsx`): Regular, the default: rows at 14 px under a 12 px head, apart by a line. Ids in mono, the name in the primary text, figures on the right in digits of one width.
- **A screen of data** (`../examples/tables/table/compact.tsx`): density="compact": the same in 12 px, for a page whose point is to show many rows at once. Only where it asks for it.
- **Figures side by side** (`../examples/tables/table/dense.tsx`): density="dense": 14 px, narrow cells, for figures read across. Each row named by its first cell, a header cell.
- **A row’s action** (`../examples/tables/table/row-action.tsx`): The id that leads to the record is a link; what acts on the row is an xs button at its end, which says what came of it.
- **Wider than its room** (`../examples/tables/table/narrow.tsx`): A table wider than the page scrolls sideways in its own frame, never the page. Its first column, which names its rows, stays in sight.
- **Nothing to show** (`../examples/tables/table/empty.tsx`): An EmptyState, compact, across its columns: what there is not, and what would bring something.
- **A long list of figures** (`../examples/tables/table/tight.tsx`): density="tight": the sizes of regular in rows half as tall, a line above each. For figures a page folds away (a chart’s, in a Disclosure), not for records to read.
- **What the columns come to** (`../examples/tables/table/totals.tsx`): TableFoot: the totals under a full line, in a weight that sets them apart; their row named by its first cell, a header cell.
- **No taller than its panel allows** (`../examples/tables/table/capped.tsx`): maxHeight: the rows scroll in the frame, under headings that stay in sight. A stop of the keyboard while it scrolls, as a table wider than its room.
- **Rows that come by themselves** (`../examples/tables/table/live.tsx`): live, on its body, for a page that polls its server: a row that comes is marked for a moment, the others glide to their new place, one that leaves fades first. Each row has its id for a key.
