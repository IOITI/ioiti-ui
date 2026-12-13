# Columns

Parts of a page side by side from a wide screen, one under the other below it: two panels, three, or what the page is about and a side beside it.

**You provide** the parts as `children`, each a column; `layout` (`halves` · `thirds` · `main-side` · `side-main`); `from` (`md` 768px · `lg` 1024px · `xl` 1280px, `lg` by default); `density="compact"` inside a panel; `className`.

```tsx
<Columns>
  <Panel title="Queues">…</Panel>
  <Panel title="Workers">…</Panel>
</Columns>
<Columns layout="main-side" from="xl">
  <Panel title="Release 2.4">…</Panel>
  <Panel title="At a glance" density="compact">…</Panel>
</Columns>
```

- At the page's gap (24px), which its parts keep one under the other; 16px with `density="compact"`, inside a panel.
- `main-side` gives the side 18rem, after the main column; `side-main`, before it. Each column may shrink below what it holds (a table scrolls in its own frame).
- The page is a column already (the shell's): a page needs no `div` of its own to stack its parts, only `Columns` to put some side by side. Tiles are a `KpiGrid`.

## Import

```tsx
import { Columns } from 'ioiti-ui'
```

## Props

### Columns

| Prop | Type | Default | What it does |
|---|---|---|---|
| `children` | `ReactNode` | required | Its parts, each a column (a Panel, a chart, a list). |
| `layout` | `halves` · `thirds` · `main-side` · `side-main` | `'halves'` | How the columns share the width: two equal (`halves`, the default), three (`thirds`), a main column and a side of 18rem after it (`main-side`) or before it (`side-main`). |
| `from` | `md` · `lg` · `xl` | `'lg'` | The width they stand side by side from (768, 1024 or 1280 px): one under the other below it. `lg` by default. |
| `density` | `'compact'` |  | The gap of a panel's parts (`compact`), where the page's is too wide: inside a Panel. |
| `className` | `string` |  | Its own classes. |

## Examples

Each is a file, written as an application would write it.

- **Two halves** (`../examples/layout/columns/halves.tsx`): Two panels side by side from 1024 px (from), one under the other below it, at the page’s gap.
- **A main column and its side** (`../examples/layout/columns/main-and-side.tsx`): layout="main-side": what the page is about, and a side of 18rem beside it from 1280 px. thirds for three; density="compact" inside a panel.
