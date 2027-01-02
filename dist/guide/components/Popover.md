# Popover

A panel beside a button for filters or a few settings: the focus goes into it, and Escape, a Tab past its end or a press elsewhere closes it, the focus back on its button.

**You provide** `label`, `trigger` (a `Button` or an `IconButton`), the panel as `children` (or a function given `close`); `side`, `align`; `open` / `defaultOpen` / `onOpenChange`.

```tsx
<Popover label="Filters" trigger={<Button variant="outline" size="sm">Filters</Button>}>
  {(close) => <form onSubmit={() => close()}>…</form>}
</Popover>
```

- It is placed in the document's body, beside its trigger where the window has room. The page stays in use behind it.
- It floats: `popover` ground, `shadow-elevated`, `radius-xl`; `glass-float` under glass. A list of actions is a `DropdownMenu`, not a popover.
- From the bar of a phone (`AppShell`'s `phoneBar`), it opens in the bar, as wide as it, its `label` for a title.
- It glides to the height of what it now holds, staying beside its trigger.

## Accessibility

Its button says it opens a dialog, and whether it is open; the panel is that dialog, named by its `label`, not modal: the page stays in reach. As it opens, the focus goes to its first control (to the panel, where it holds none).

| Key | What it does |
|---|---|
| Enter, Space | On its button: opens it |
| Tab, Shift+Tab | The next control in it, or the one before; past its last or before its first, closes it, the focus back on its button |
| Escape | Closes it, the focus back on its button |

## Import

```tsx
import { Popover } from 'ioiti-ui'
```

## Props

### Popover

| Prop | Type | Default | What it does |
|---|---|---|---|
| `trigger` | `ReactElement<TriggerProps>` | required | What opens it: a button that takes a ref (`Button`, `IconButton`), given the popover's props. |
| `children` | `ReactNode \| ((close: () => void) => ReactNode)` | required | What it holds, or a function of `close`, for a control in it that closes it. |
| `label` | `string` | required | Its name for a screen reader: "Filters". |
| `open` | `boolean` |  |  |
| `defaultOpen` | `boolean` | `false` |  |
| `onOpenChange` | `(open: boolean) => void` |  |  |
| `side` | `top` · `bottom` · `left` · `right` | `'bottom'` |  |
| `align` | `start` · `center` · `end` | `'start'` |  |
| `width` | `'trigger' \| number \| 'auto'` | `'auto'` | Its width: the trigger's, a number of pixels, or its content's (the default). |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **A form inside** (`../examples/overlays/popover/form.tsx`): Filters, applied by its own button, which closes it. The focus goes in; Escape, a Tab past its end or a press elsewhere closes it, the focus back on its button.
- **A few settings** (`../examples/overlays/popover/settings.tsx`): At the end of a row, under its icon button and aligned on its end: each box applies at once. The page stays in use.
- **Placed and sized** (`../examples/overlays/popover/placement.tsx`): On the side asked where there is room; as wide as its content, a number of pixels or its trigger; opened and closed by the page (open, onOpenChange).
