# Panel

The box every section of a page sits in: a hairline `border` at 70%, `surface` at half its strength over `background`, `radius-2xl` corners, a `part-title` heading and its body padded `panel-padding`.

**You provide** `title`, `description`, an `action` on the right (a small outline button, a quiet `TextLink`), the body as `children`; a `bar` beside the title if wanted; `density="compact"` brings the body close under the title for a list or a table; `id` makes it a target. A box set apart in it is a `PanelInset` (`className`, `children`).

```tsx
<Panel title="Latest orders" description="The five sent last."
  action={<Button size="sm" variant="outline">View all</Button>} density="compact">
  <Table aria-label="Latest orders">…</Table>
</Panel>
```

- **Its title is `part-title`** (18 px, semibold), its description `body` in `muted-foreground`, as a `Section`'s in a sheet: well above the text it heads, under the page's title. Keep it to a few words: in a narrow column it wraps.
- **A `bar` is optional**: 3 px, `foreground`, the accent's `brand` with one, as beside a `Section`'s title. The panel's frame sets it apart already: give a bar to the panel a page is about, or to every panel of it, never to a few at random.
- A panel in parts has a `Section` for each, a step smaller (`subpart-title`), a line between two.
- What is inside a panel has no second card around it; a nested box is a `PanelInset`: `radius-xl`, a fainter border, `surface-raised` at 60%, `glass-raised` under glass.
- Rows inside are apart by `border` at 40%. Under glass a panel is `glass-card` with an edge lit at its top.
