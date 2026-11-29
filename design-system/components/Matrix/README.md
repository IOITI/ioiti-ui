# Matrix

Values by two dimensions, read exactly: a table whose every cell holds its figure, tinted by it. For a sweep of two settings, things compared period by period.

**You provide** `aria-label` (every matrix is named), `rows` and `columns` (each `{ id, label }`), `value` (the figure where a row meets a column, by their ids; nothing where there is none); `format` (how a figure is written: a percentage, an amount); `scale` (`signed` by sign and size · `unsigned` from the least to the most); `corner` (what the rows and the columns are); `marked` (`{ row, column, label }`: the cell set apart, and why); `onCellPress` or `cellHref` where a cell does or leads to something, `pending` while an action is under way.

```tsx
<Matrix aria-label="Result by stop and target" rows={stops} columns={targets} value={(stop, target) => results[stop]?.[target]}
  format={(value) => formatPercent(value, true, 1)} corner="Stop ↓ · Target →"
  marked={{ row: best.stop, column: best.target, label: 'Best' }} onCellPress={(stop, target) => open(stop, target)} />
```

- A cell is its figure in `body`, right-aligned in `tabular-nums`, on a tint of its colour: `chart-positive` above zero and `chart-negative` below, by its size against the largest, 40% at most; under `unsigned`, the text's own colour, 12% at most. Zero, and the least figure, are clear.
- Colour is never alone: the figure is always written, with its sign; a cell with nothing says so. The cell set apart has a ring, and its word for a screen reader.
- Wider than its room, it scrolls sideways in its own frame, as a `Table`. Up to a dozen rows and columns: past that, a `DataTable`.
- Where the pattern matters more than each figure (the days of a year, the hours of a week), use an `ActivityHeatmap`; for records, a `Table`.

## Accessibility

A table: each cell is read with the heading of its row and of its column. A cell that does or leads to something is the browser's own button or link, named by its figure, then its row and its column ("+12.4%: Stop 1.5%, Target 3%"), and by the word that sets it apart; Tab goes through them in order.
