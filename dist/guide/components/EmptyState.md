# EmptyState

What a page, a panel or a table says when it has nothing to show: what is not there under a heading, why, and the way to something. `EmptyText` is one quiet line; `ErrorText` what went wrong with an action, under its button.

**You provide** `title`, `description`, `icon` (a lucide icon), `actions` (a `ButtonLink` to create, an outline `Button`); `headingLevel` one under what holds it; `density="compact"` inside a panel or across a table's columns, its heading a level lower.

```tsx
<EmptyState icon={<FileCode />} title="No detection rule yet"
  description="Rules pushed to the repository appear here, with what they detect and where they run."
  actions={<ButtonLink href="/rules/new" leftIcon={<Plus />}>Write a rule</ButtonLink>} />
```

- The title says what is not there ("No run yet"), never "No data" or "Nothing here".

## Import

```tsx
import { EmptyState } from 'ioiti-ui'
```

## Props

### EmptyState

| Prop | Type | Default | What it does |
|---|---|---|---|
| `icon` | `ReactNode` |  | What would be there, as an icon of lucide-react: `<Inbox />`. |
| `title` | `ReactNode` | required | What there is not: "No detection rule yet". |
| `headingLevel` | `1` · `2` · `3` · `4` · `5` · `6` |  | The level of its heading, one under what holds it: 2 under the page's (3 when `density="compact"`, under a panel's). |
| `description` | `ReactNode` |  | Why, and what would bring something. |
| `actions` | `ReactNode` |  | What to do about it: a `Button` for an action, a `ButtonLink` for a page, or a few. |
| `density` | `regular` · `compact` | `'regular'` | `compact`: smaller and closer, inside a `Panel` or across the columns of a table's body; its heading a level lower. |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Nothing yet** (`../examples/states/empty-state/page.tsx`): What there is not under a heading, why, and what to do about it: a link to create, a button for another way.
- **Compact, in a panel** (`../examples/states/empty-state/compact.tsx`): Smaller and closer inside a panel, its heading one level under the panel’s; nothing matched, with the way back to something.
- **Across a table’s columns** (`../examples/states/empty-state/in-a-table.tsx`): In one cell spanning the columns: the table keeps its head, which says what would be there.
