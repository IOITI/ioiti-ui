# Panel

The box every section of a page sits in: a hairline `border` at 70%, `surface` at half its strength over `background`, `radius-2xl` corners, a `part-title` heading and its body padded `panel-padding`.

**You provide** `title`, `description`, an `action` on the right (a small outline button, a quiet `TextLink`), the body as `children`; a `bar` beside the title if wanted; `density="compact"` brings the body close under the title for a list or a table; `expandable`, a button at the end of its header that opens it large (`expanded`, `defaultExpanded`, `onExpandedChange` hold it); `id` makes it a target. A box set apart in it is a `PanelInset` (`className`, `children`).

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
- **One to look into is `expandable`**: a chart, a log, a wide table. The same panel goes over the page and comes back to its place, with what is in it as it was: a chart's zoom, a field's words, how far a list is scrolled. Its charts, its `LogViewer` and its tables and code with a `maxHeight` share the height there is. Not a panel of a few figures, nor one in a dialog or a sheet, which would hold it in.

## Accessibility

A section under its heading. The button of an `expandable` one is named by what it does and by the title ("Enlarge Latest orders"). Large, the panel is a modal dialog of that title: the keyboard is kept in it, a screen reader is told how to put it back, and the focus stays on the button, or goes back to what opened it. A press beside it puts it back too.

| Key | What it does |
|---|---|
| Tab, Shift+Tab | In a large panel: the next control in it, or the one before, round from its last to its first |
| Escape | Puts a large panel back in its place; a chart in it gives up first what is read or chosen in it |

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
| `bar` | `boolean` | `false` | A bar beside its title and its description, as beside a Section's in a sheet: in ink, or in the accent's colour. For the panel a page is about, or for every panel of it. |
| `className` | `string` |  |  |
| `bodyClassName` | `string` |  |  |
| `density` | `regular` · `compact` | `'regular'` | `compact`: its body starts close under the header, for a list or a table whose first row is the content. |
| `expandable` | `boolean` | `false` | A button at the end of its header opens it large, over the page: the same panel, what is in it as it was (a chart's zoom, how far a list is scrolled), its charts, its logs and its capped tables as tall as the window lets them be. The button, Escape or a press beside it puts it back. For a panel of a page, with a `title` to be named by. |
| `expanded` | `boolean` |  | Whether it is large, held by the page. |
| `defaultExpanded` | `boolean` | `false` | Whether it is large at first, the panel holding it then. |
| `onExpandedChange` | `(expanded: boolean) => void` |  | Told as it is made large, and as it is put back. |
| `children` | `ReactNode` | required |  |

### PanelInset

| Prop | Type | Default | What it does |
|---|---|---|---|
| `className` | `string` |  |  |
| `children` | `ReactNode` | required |  |

## Examples

Each is a file, written as an application would write it.

- **Title, description, action** (`../examples/layout/panel/parts.tsx`): Every section of a page sits in one: a hairline border, the surface at half its strength, soft corners. Its title is well above the text it heads; its action, on the right, a small outline button or a quiet link.
- **With a bar** (`../examples/layout/panel/with-a-bar.tsx`): bar: the mark a Section has in a sheet, in ink or in the accent’s colour. Optional: the panel’s frame sets it apart already. For the panel a page is about, or for every panel of it.
- **A box set apart** (`../examples/layout/panel/set-apart.tsx`): PanelInset: a figure’s detail, a note, a shade off the panel (a faint tint of it under glass), never a second card.
- **Compact, holding a table** (`../examples/layout/panel/dense.tsx`): density="compact" brings the body close under the title: for a list or a table whose first row is the content.
- **Opened large** (`../examples/layout/panel/expandable.tsx`): expandable: a button at the end of its header opens it over the page, from its place, and Escape puts it back. The same panel: the stretch chosen is still chosen, and the chart is as tall as the window lets it be.
