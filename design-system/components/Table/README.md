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
