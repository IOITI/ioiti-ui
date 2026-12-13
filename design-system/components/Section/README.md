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
