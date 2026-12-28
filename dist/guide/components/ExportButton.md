# ExportButton

Saves the rows a page shows as a CSV file named with the day, spreadsheet formulas neutralised.

**You provide** `name` (the file's name without the day or the extension: `items` saves `items-2026-10-26.csv`), `rows` (those loaded on the page), `columns` (`[{ header, value: (row) => … }]`).

```tsx
<ExportButton name="items" rows={rows} columns={[
  { header: 'Id', value: (row) => row.id },
  { header: 'Item', value: (row) => row.name },
  { header: 'Amount', value: (row) => row.amount },
]} />
```

- It is an outline `sm` button, "Export CSV" (in IoitiProvider's language) with a download icon, beside the table it saves. With no rows, it cannot be pressed. The file saved, it says "Exported" for a moment, to a screen reader too.
- Numbers stay numbers; a text cell that starts with `=`, `+`, `-` or `@` is written so that a spreadsheet does not run it. The file starts with a byte-order mark, so Excel reads it as UTF-8.
- For another trigger, or other words, use `toCsv(rows, columns)` and `downloadCsv(filename, content)`.

## Import

```tsx
import { ExportButton } from 'ioiti-ui'
```

## Props

### ExportButton

| Prop | Type | Default | What it does |
|---|---|---|---|
| `name` | `string` | required | File name without date or extension, e.g. "orders": the day of the export is added ("orders-2026-10-26.csv"). |
| `rows` | `readonly T[]` | required |  |
| `columns` | `readonly CsvColumn<T>[]` | required |  |

## Examples

Each is a file, written as an application would write it.

- **Rows as a CSV file** (`../examples/actions/export-button/csv.tsx`): The rows a page shows, saved as a CSV file named with the day; a value that a spreadsheet would read as a formula is neutralised.
