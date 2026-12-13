# Panel

The box every section of a page sits in: a hairline `border` at 70%, `surface` at half its strength over `background`, `radius-2xl` corners, a `section-title` heading and its body padded `panel-padding`.

**You provide** `title`, `description`, an `action` on the right (a small outline button, a quiet `TextLink`), the body as `children`; `density="compact"` brings the body close under the title for a list or a table; `id` makes it a target. A box set apart in it is a `PanelInset` (`className`, `children`).

```tsx
<Panel title="Latest orders" description="The five sent last."
  action={<Button size="sm" variant="outline">View all</Button>} density="compact">
  <Table aria-label="Latest orders">…</Table>
</Panel>
```

- A panel in parts has a `Section` for each, at its title's size, a line between two.
- What is inside a panel has no second card around it; a nested box is a `PanelInset`: `radius-xl`, a fainter border, `surface-raised` at 60%, `glass-raised` under glass.
- Rows inside are apart by `border` at 40%. Under glass a panel is `glass-card` with an edge lit at its top.

## Import

```tsx
import { Panel, PanelInset } from 'ioiti-ui'
```

## Props

### Panel

| Prop | Type | Default | What it does |
|---|---|---|---|
| `id` | `string` |  | An anchor a link can lead to (`#trades`). |
| `title` | `ReactNode` |  |  |
| `description` | `ReactNode` |  |  |
| `action` | `ReactNode` |  |  |
| `className` | `string` |  |  |
| `bodyClassName` | `string` |  |  |
| `density` | `regular` · `compact` | `'regular'` | `compact`: its body starts close under the header, for a list or a table whose first row is the content. |
| `children` | `ReactNode` | required |  |

### PanelInset

| Prop | Type | Default | What it does |
|---|---|---|---|
| `className` | `string` |  |  |
| `children` | `ReactNode` | required |  |

## Examples

Each is a file, written as an application would write it.

- **Title, description, action** (`../examples/layout/panel/parts.tsx`): Every section of a page sits in one: a hairline border, the surface at half its strength, soft corners. Its title is a section’s; its action, on the right, a small outline button or a quiet link.
- **A box set apart** (`../examples/layout/panel/set-apart.tsx`): PanelInset: a figure’s detail, a note, a shade off the panel (a faint tint of it under glass), never a second card.
- **Compact, holding a table** (`../examples/layout/panel/dense.tsx`): density="compact" brings the body close under the title: for a list or a table whose first row is the content.
