# Section

A part of a sheet, a dialog or a panel under its title: `part-title` and a bar beside it in a sheet, well above the text, a line between two parts.

**You provide** `title`, `description`, an `icon` if it helps to tell the parts apart (`<ShieldCheck />`, of lucide-react), an `action` at the end of the title's line (a quiet `TextLink`, a small outline button), what it holds as `children`; `id` makes it a target. Put them one after the other in a `SheetBody`, a `Dialog` or a `Panel`: they space themselves.

```tsx
<SheetBody>
  <Section title="What changed" description="2 changes in 1 version.">…</Section>
  <Section title="The rules it reaches" description="3 deployed rules read its data.">…</Section>
</SheetBody>
```

- A page's sections are `Panel`s. A Section is a part of what holds it: a sheet, a dialog, a panel.
- Its heading is one level under the title of what holds it: an h3 in a sheet or a dialog (their title is an h2), an h3 in a panel with a title, one level deeper in another Section. It is no landmark: a screen reader moves through the parts by their headings.
- **Its size follows what holds it**, never larger than it. In a sheet or a dialog its title is `part-title` (18 px, semibold), as a `Panel`'s; 16 px in a dialog on a phone, whose own title is smaller there; in a panel, or in another Section, `subpart-title` (16 px); deeper, `section-title`, the size of the text. Its description is `body` in `muted-foreground`, `small` at the deepest.
- **A bar beside the title and its description** marks a part of a sheet or a dialog: 3 px, `foreground`, the accent's `brand` with one. A part of a part has none, nor a part of a panel, whose own `bar` is a Panel's to take: one mark for one level. What it holds starts at the sheet's edge, under the bar.
- **An `icon` is optional**, and stands in the bar's place: a tile of 40 px (32 px in a panel or another Section), `surface-raised` with a `border`, the accent's `brand-soft` and `brand-text` with one. Give every part of a sheet one, or none: an icon beside one and a bar beside the next are two marks for one thing. It is drawn, not said: the title says it all.
- A Section that follows another has a line above it, `border` at 70 %, with 32 px on each side in a sheet or a dialog, 24 px in a panel or another Section. The first has none.
- What it holds is 16 px under its header in a sheet or a dialog, 12 px elsewhere; what it holds has no second card around it.
- Its action is centred on its title's line.
- Titles beside what they head, in a column of their own: `AnnotatedSection`. The two go together in one place.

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
| `icon` | `ReactNode` |  | What it is about, as an icon of lucide-react (`<ShieldCheck />`), beside its title: every part of a place, or none. |
| `action` | `ReactNode` |  | At the end of its title's line: a quiet link, a small outline button. |
| `className` | `string` |  | The classes of its `<section>`. |
| `children` | `ReactNode` |  | What it holds. |

## Examples

Each is a file, written as an application would write it.

- **In a sheet** (`../examples/layout/section/in-a-sheet.tsx`): Each part of a record under its title, well above the text, a bar beside it and a line between two: an h3 under the sheet’s title, a part of a part an h4, a step smaller, without a bar.
- **In a panel** (`../examples/layout/section/in-a-panel.tsx`): Its parts a step smaller than the panel’s title, never larger than what holds them, without a bar; an action at the end of a title’s line. Then with icons, in smaller tiles.
- **With icons** (`../examples/layout/section/with-icons.tsx`): icon: a tile in the bar’s place, in the accent’s tint with one. Optional: every part of a sheet has one, or none.
