# Matrix

Values by two dimensions, read exactly: a table whose every cell holds its figure, tinted by it. For a sweep of two settings, things compared period by period.

**You provide** `aria-label` (every matrix is named), `rows` and `columns` (each `{ id, label }`), `value` (the figure where a row meets a column, by their ids; nothing where there is none); `format` (how a figure is written: a percentage, an amount); `scale` (`signed` by sign and size · `unsigned` from the least to the most); `corner` (what the rows and the columns are); `marked` (`{ row, column, label }`: the cell set apart, and why; several as a list); `onCellPress` or `cellHref` where a cell does or leads to something, `pending` while an action is under way; `selected` (`{ row, column }` or `null`: the cell chosen by a press); `detail` (a second line under a cell's figure: what it rests on), `isCellMuted` (the cells that rest on too little to be compared), `cellHint` (what a cell means, in a hint); a row's or a column's `header` (a node in place of its label: a link, a badge).

```tsx
<Matrix aria-label="Result by stop and target" rows={stops} columns={targets} value={(stop, target) => results[stop]?.[target]}
  format={(value) => formatPercent(value, true, 1)} corner="Stop ↓ · Target →"
  marked={{ row: best.stop, column: best.target, label: 'Best' }} onCellPress={(stop, target) => open(stop, target)} />
```

- A cell is its figure in `body`, right-aligned in `tabular-nums`, on a tint of its colour: `chart-positive` above zero and `chart-negative` below, by its size against the largest, 40% at most; under `unsigned`, the text's own colour, 12% at most. Zero, and the least figure, are clear. New figures fade from one tint to the next.
- Colour is never alone: the figure is always written, with its sign; a cell with nothing says so. The cell set apart has a ring, and its word for a screen reader.
- A figure that rests on too little (three days, six parcels) is not set against the others: `isCellMuted` writes it in the muted colour without a tint and leaves it out of what the strongest tint stands for, so that it never sets the scale. Its `detail` says on what it rests, and why it is not compared.
- The cell a press chose has a bar of the text's colour along its foot, as a chosen tab has: it is told at a glance from the ring of a cell set apart, and a cell may be both. Another cell chosen, or set apart, the bar or the ring goes to it.
- A second line is one short fact about the figure, in `caption` and the muted colour: a count, a share. A sentence goes in `cellHint`.
- Wider than its room, it scrolls sideways in its own frame, the names of its rows in sight and fading on the side where there is more, as a `Table`. Up to a dozen rows and columns: past that, a `DataTable`.
- Where the pattern matters more than each figure (the days of a year, the hours of a week), use an `ActivityHeatmap`; for records, a `Table`.

## Accessibility

A table: each cell is read with the heading of its row and of its column. A cell that does or leads to something is the browser's own button or link, named by its figure, then its row and its column ("+12.4%: Stop 1.5%, Target 3%"), and by the word that sets it apart, then its second line; Tab goes through them in order. Where a press chooses a cell (`selected`), each button says whether it is pressed; a cell that is a link, or does nothing, is the current one of its table. A hint is reached by the keyboard too: on a cell that does nothing, it is a stop of its own.

## Import

```tsx
import { Matrix } from 'ioiti-ui'
```

## Props

### Matrix

| Prop | Type | Default | What it does |
|---|---|---|---|
| `aria-label` | `string` |  | What it shows, for a screen reader: every matrix is named, by this or by `aria-labelledby`. |
| `aria-labelledby` | `string` |  | The id of what names it, where a heading on the page does. |
| `rows` | `readonly MatrixAxisValue[]` | required | Its rows, in order. |
| `columns` | `readonly MatrixAxisValue[]` | required | Its columns, in order. |
| `value` | `(row: string, column: string) => number \| null \| undefined` | required | The figure where a row meets a column, by their ids; nothing where there is none. |
| `format` | `(value: number) => string` |  | How a figure is written (a percentage, an amount). Without it, the locale's number: a whole one as it is, any other to two decimals. |
| `scale` | `signed` · `unsigned` | `'signed'` | How the cells are tinted. `signed`, the default: what is above zero in the positive colour, what is below in the negative, each by its size against the largest. `unsigned`: one quiet tone, from the least figure to the most. |
| `corner` | `ReactNode` |  | What its rows and its columns are, in its corner: "Stop ↓ · Target →". |
| `detail` | `(row: string, column: string) => string \| undefined` |  | A second line under a cell's figure, smaller: what the figure rests on ("5 of 7 up, 7 days"). It is part of the cell's name; a cell with nothing may have one too. |
| `isCellMuted` | `(row: string, column: string) => boolean` |  | The cells whose figure rests on too little to be set against the others: written in the muted colour, never tinted, and left out of what the strongest tint stands for. Say why in `detail`: colour is never alone. |
| `marked` | `MatrixMark \| readonly MatrixMark[]` |  | The cell set apart by a ring, and the word that says why; several, as a list. |
| `selected` | `MatrixCellRef \| null` |  | The cell chosen, where pressing one chooses it (`onCellPress`): its button is said pressed, and marked by a bar along its foot. `null` while none is: each button then says it is not pressed. |
| `cellHint` | `(row: string, column: string) => ReactNode` |  | What a cell means, said on hover, on focus and on a tap: a sentence the cell has no room for. |
| `onCellPress` | `(row: string, column: string) => void` |  | What a cell does when it is pressed: each is then a button, named by its row, its column and its figure. |
| `cellHref` | `(row: string, column: string) => string \| undefined` |  | Where a cell leads: each is then a link, drawn by the application's. `onCellPress` is not read with it. |
| `pending` | `boolean` | `false` | An action under way, started from a cell: none can be pressed meanwhile. |
| `className` | `string` |  | The classes of the frame it scrolls sideways in. |

## Examples

Each is a file, written as an application would write it.

- **Two settings tried against each other** (`../examples/tables/matrix/sweep.tsx`): scale="signed", the default: what rose in the positive colour and what fell in the negative, by its size against the largest. Each cell a button named by its figure, its row and its column; the best one set apart, and said so.
- **Counts, from the least to the most** (`../examples/tables/matrix/counts.tsx`): scale="unsigned": one quiet tone, where a figure has no sign that means something. Cells that do nothing are plain cells.
- **What each figure rests on** (`../examples/tables/matrix/rests-on.tsx`): detail: a second line under the figure. isCellMuted: a figure that rests on too little is written without a tint, and left out of the scale; its hint says why. Several cells set apart, the pressed one chosen, a heading that is a link.
