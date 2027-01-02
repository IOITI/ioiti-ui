# Columns

Parts of a page side by side from a wide screen, one under the other below it: two panels, three, or what the page is about and a side beside it.

**You provide** the parts as `children`, each a column; `layout` (`halves` · `thirds` · `main-side` · `side-main`); `from` (`md` 768px · `lg` 1024px · `xl` 1280px, `lg` by default); `by="room"` where `from` is a width of the room they have, not the window's; `density="compact"` inside a panel; `className`.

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
- A page that a sheet pushes aside, or a part the reader resizes, takes `by="room"`: the window stays as wide while the page has half of it. `from` is then 672, 896 or 1152px of that room. What one of the parts shows on one side of it only follows the same room, with Tailwind's container variants: `@4xl:hidden` and `@max-4xl:hidden` go with `lg`, `@2xl` with `md`, `@6xl` with `xl`.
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
| `by` | `window` · `room` | `'window'` | What `from` is a width of: the window (the default), or the room the columns have (`room`: 672, 896 or 1152 px of it), for a page that a sheet pushes aside, or a part the reader resizes. A part of theirs shown only on one side of it follows the same room (`@4xl:hidden`, `@max-4xl:hidden` with `lg`). |
| `density` | `'compact'` |  | The gap of a panel's parts (`compact`), where the page's is too wide: inside a Panel. |
| `className` | `string` |  | Its own classes. |

## Examples

Each is a file, written as an application would write it.

- **Two halves** (`../examples/layout/columns/halves.tsx`): Two panels side by side from 1024 px (from), one under the other below it, at the page’s gap.
- **A main column and its side** (`../examples/layout/columns/main-and-side.tsx`): layout="main-side": what the page is about, and a side of 18rem beside it from 1280 px. thirds for three; density="compact" inside a panel.
- **By the room they have** (`../examples/layout/columns/by-the-room.tsx`): by="room": side by side while the page has 672 px, whatever the window’s width. Beside a sheet that pushes it aside, or a panel dragged narrower, they go one under the other.
