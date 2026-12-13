# AnnotatedSection

A part whose title stands beside what it holds: settings and what each group of them does, the parts of a wide sheet; one over the other where there is no room for both.

**You provide** `title`, `description`, an `action` under it (a quiet `TextLink`, a small outline button), what it holds as `children`; `id` makes it a target. Put them one after the other in a `Panel`, a `SheetBody` (`size="lg"`) or a page: they space themselves.

```tsx
<Panel title="Settings">
  <AnnotatedSection title="The shop" description="Its name and its address, as customers read them on an order.">…</AnnotatedSection>
  <AnnotatedSection title="Notifications" description="Sent to everyone who may change the shop.">…</AnnotatedSection>
</Panel>
```

- **Side by side by the room there is**, not by the window: what it holds needs 320 px beside its title, or goes under it (a phone, a sheet of size `sm` or `md`, a dialog). The title's column is 11rem in a sheet, up to 18rem on a page, the same in every part of one place; what it holds takes the rest.
- Choose it where the description says what is set or read beside it, and each part is short. Where a part is wide (a table, a chart), or its title must be found while scrolling, a `Section`, whose title stands over it. A column of panels beside another is `Columns`.
- Its title is `subpart-title` (16 px), over a `body` description in `muted-foreground`; in a panel `section-title`, over a `small` one. Beside its content it needs no bar and no larger size.
- Its heading is one level under the title of what holds it, and a line of `border` at 70 % stands between two parts, as a `Section`'s: the two go together in one place. It is no landmark: a screen reader moves through the parts by their headings, then through what they hold, in that order on every screen.
- A form's fields keep a width to be read at (`max-w-md`): the column may be wider.

## Import

```tsx
import { AnnotatedSection } from 'ioiti-ui'
```

## Props

### AnnotatedSection

| Prop | Type | Default | What it does |
|---|---|---|---|
| `id` | `string` |  | An anchor a link can lead to (`#notifications`). |
| `title` | `ReactNode` | required | Its title: a heading one level under the title of what holds it. |
| `description` | `ReactNode` |  | Under its title: what is set or read beside it, and why. |
| `action` | `ReactNode` |  | Under its description: a quiet link, a small outline button. |
| `className` | `string` |  | The classes of its `<section>`. |
| `children` | `ReactNode` |  | What it holds, beside its title. |

## Examples

Each is a file, written as an application would write it.

- **Settings in a panel** (`../examples/layout/annotated-section/settings.tsx`): Each group of settings beside its title and what it does, a line between two. Without the room for both, as on a phone, its title stands over it.
- **In a wide sheet** (`../examples/layout/annotated-section/in-a-sheet.tsx`): The parts of a record, their titles in a column: an h3 under the sheet’s title, its action under its description.
