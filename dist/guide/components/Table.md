# Table

The plain table of the pages: `Table`, `TableHead`, `TableBody`, `TableRow`, `TableHeaderCell`, `TableCell`, in three densities.

**You provide** `aria-label` (every table is named), the rows; `density="dense"` for figures side by side (`regular` is the default, for records in a panel; `compact`, the same in `small`, only for a screen of data that asks for it); `numeric` on the cells of figures.

```tsx
<Table aria-label="Latest orders">
  <TableHead><TableRow><TableHeaderCell>Order</TableHeaderCell><TableHeaderCell numeric>Amount</TableHeaderCell></TableRow></TableHead>
  <TableBody>{orders.map((o) => <TableRow key={o.id}><TableCell className="font-mono">{o.id}</TableCell><TableCell numeric>{formatMoney(o.amount)}</TableCell></TableRow>)}</TableBody>
</Table>
```

- The rows in `body` (14px), the head in `small`, `muted-foreground`. Figures go right, in `tabular-nums`; ids in `mono`.
- Rows are apart by `border` at 40%. Wider than the page, a table scrolls sideways in its own frame. Sorting, filters and pages: `DataTable`.
- Nothing to show: an `EmptyState` across its columns (`density="compact"`).

## Import

```tsx
import { Table, TableHead, TableBody, TableRow, TableHeaderCell, TableCell } from 'ioiti-ui'
```

## Props

### Table

| Prop | Type | Default | What it does |
|---|---|---|---|
| `density` | `regular` · `compact` · `dense` | `'regular'` |  |
| `wrapperClassName` | `string` |  | The classes of the frame that scrolls sideways (`hidden sm:block`). |

And what a `<table>` takes.

### TableHead

It takes what a `<thead>` takes.

### TableBody

It takes what a `<tbody>` takes.

### TableRow

It takes what a `<tr>` takes.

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
- **Wider than its room** (`../examples/tables/table/narrow.tsx`): A table wider than the page scrolls sideways in its own frame, never the page.
- **Nothing to show** (`../examples/tables/table/empty.tsx`): An EmptyState, compact, across its columns: what there is not, and what would bring something.
