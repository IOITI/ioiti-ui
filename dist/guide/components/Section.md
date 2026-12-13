# Section

A part of a sheet, a dialog or a panel under its title: `part-title` in a sheet or a dialog, a step above the text, a line between two parts.

**You provide** `title`, `description`, an `action` at the end of the title's line (a quiet `TextLink`, a small outline button), what it holds as `children`; `id` makes it a target. Put them one after the other in a `SheetBody`, a `Dialog` or a `Panel`: they space themselves.

```tsx
<SheetBody>
  <Section title="What changed" description="2 changes in 1 version.">…</Section>
  <Section title="The rules it reaches" description="3 deployed rules read its data.">…</Section>
</SheetBody>
```

- A page's sections are `Panel`s. A Section is a part of what holds it: a sheet, a dialog, a panel.
- Its heading is one level under the title of what holds it: an h3 in a sheet or a dialog (their title is an h2), an h3 in a panel with a title, one level deeper in another Section. It is no landmark: a screen reader moves through the parts by their headings.
- In a sheet or a dialog its title is `part-title` (16 px, semibold), over a `body` description in `muted-foreground`. In a panel, and in another Section, it is `section-title`, a panel's title's size, over a `small` description: a part is never larger than what holds it.
- A Section that follows another has a line above it, `border` at 70 % (the glass's hairline under glass), with 24 px on each side. The first has none.
- What it holds is 12 px under its header; what it holds has no second card around it.

## Import

```tsx
import { Section } from 'ioiti-ui'
```

## Props

### Section

| Prop | Type | Default | What it does |
|---|---|---|---|
| `id` | `string` |  | An anchor a link can lead to (`#changes`). |
| `title` | `ReactNode` | required | Its title: a heading one level under the title of what holds it. |
| `description` | `ReactNode` |  | A line under its title: what it holds, where it comes from. |
| `action` | `ReactNode` |  | At the end of its title's line: a quiet link, a small outline button. |
| `className` | `string` |  | The classes of its `<section>`. |
| `children` | `ReactNode` |  | What it holds. |

## Examples

Each is a file, written as an application would write it.

- **In a sheet** (`../examples/layout/section/in-a-sheet.tsx`): Each part of a record under its title, a step above the text, a line between two: an h3 under the sheet’s title, a part of a part an h4 at a panel title’s size.
- **In a panel** (`../examples/layout/section/in-a-panel.tsx`): Its parts at the panel title’s size, never larger than what holds them; an action at the end of a title’s line.
