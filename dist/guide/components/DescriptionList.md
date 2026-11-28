# DescriptionList

Terms and their details: a summary in rows, a record's details with its terms in a column, figures side by side, facts in a line.

**You provide** `items` (`[{ term, details }]`); `layout` (`rows` · `columns` with `termWidth` · `grid` with `columns` · `inline`); `numeric` to line figures up; `boxed`, `divided`, `compressed`.

```tsx
<DescriptionList layout="columns" termWidth="9rem"
  items={[{ term: 'Reference', details: 'IT-1042' }, { term: 'Customer', details: 'Atelier Brun, Lyon' }]} />
```

- Terms in `text-secondary`, details in `foreground`.

## Import

```tsx
import { DescriptionList } from 'ioiti-ui'
```

## Props

### DescriptionList

| Prop | Type | Default | What it does |
|---|---|---|---|
| `items` | `DescriptionItem[]` | required |  |
| `layout` | `rows` · `columns` · `grid` · `inline` | `'rows'` | `rows`: each term and its details on one line, the details at the end (a summary, a card). `columns`: the terms in a column of their own, ruled rows (a record's details). `grid`: each term over its details, in columns (figures side by side). `inline`: one after the other in a sentence's flow (facts about a line of a list). |
| `columns` | `2` · `3` · `4` | `2` | For `grid`: how many columns, from a small screen up (one on a phone). |
| `termWidth` | `string` | `'12rem'` | For `columns`: the width of the terms' column. |
| `divided` | `boolean` | `false` | Rows divided by a rule (`columns` always are). |
| `boxed` | `boolean` | `false` | A border around it, its rows divided. |
| `compressed` | `boolean` | `false` | Tighter rows and smaller text. |
| `numeric` | `boolean` | `false` | The details as figures: digits of one width, so that they line up. |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **A summary in rows** (`../examples/tables/description-list/rows.tsx`): rows, the default: each term and its details on one line, the details at the end. Boxed for a total, divided for a longer list; numeric lines figures up.
- **A record’s details** (`../examples/tables/description-list/columns.tsx`): columns: the terms in a column of their own (termWidth), the details beside them, a long one wrapping under itself.
- **Figures side by side** (`../examples/tables/description-list/grid.tsx`): grid: two to four columns from a small screen up, one on a phone; each term over its figure.
- **Facts in a line** (`../examples/tables/description-list/inline.tsx`): inline, compressed: a few facts under a heading, wrapping as the room ends.
