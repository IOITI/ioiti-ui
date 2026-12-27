# Dialog

A dialog, in four widths (and a full one, for two things side by side): it settles in from what opened it, keeps the focus, and gives it back.

**You provide** `open` / `onOpenChange` (or `defaultOpen`, the dialog then closing itself), `onClose` (told too as it closes), `title`, `description`, the content as `children`, `footer` (the buttons); `size` (`sm` · `md` · `lg` · `xl` · `full`, `md` by default); `closeOnBackdrop` (`true`), `showCloseButton` (`true`).

```tsx
<Dialog open={open} onOpenChange={setOpen} title="Rename the project"
  description="Its address stays the same: links to it keep working."
  footer={<><Button variant="ghost" size="sm" onClick={() => setOpen(false)}>Cancel</Button><Button size="sm" onClick={rename}>Rename</Button></>}>
  <Input aria-label="Name" />
</Dialog>
```

- One dialog at a time, drawn in the document's body; a click outside closes it (`closeOnBackdrop`).
- The footer is on the right: a ghost Cancel, then the one primary button. To confirm what cannot be undone, `ConfirmAction` (built on it). A record beside the page is a `Sheet`.
- What it holds may change while it is open (an answer that comes, a part shown on demand, a message): it glides to its new height, its buttons with its edge.
- It draws with `surface`, `border`, `text-primary`, `text-secondary`, `shadow-elevated` and `radius-2xl`, over a black scrim at 50%; under glass, `glass-float` over `glass-scrim`.
- Formerly `SettleModal`, removed in 1.0: `npx ioiti-ui-codemod` rewrites it.

## Accessibility

A modal dialog, named by its `title` and described by its `description`. One without a title is named by `aria-label` (or `aria-labelledby`), or a screen reader says "dialog" and nothing else: in development, a dialog with no name says so in the console. As it opens, the focus goes to the dialog itself, its name read first, and as it closes, back to what opened it. Its × is a button named Close.

| Key | What it does |
|---|---|
| Tab, Shift+Tab | The next control in it, or the one before, round from its last to its first |
| Escape | Closes it; a list or a menu open in it closes first |
| The `shortcut` of a button in it | Presses it; those of the page under it wait |

## Import

```tsx
import { Dialog } from 'ioiti-ui'
```

## Props

### Dialog

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | `boolean` |  | Open, held by the page (told of each change by `onOpenChange`, of its closing by `onClose`). |
| `defaultOpen` | `boolean` | `false` | Open at first, the dialog holding it then (it closes itself); closed by default. |
| `onOpenChange` | `(open: boolean) => void` |  | Told of every change, whoever holds it: `false` when Escape, its backdrop or its × closes it. |
| `onClose` | `() => void` |  | Told when Escape, its backdrop or its × closes it. |
| `title` | `ReactNode` |  |  |
| `description` | `ReactNode` |  |  |
| `children` | `ReactNode` |  |  |
| `footer` | `ReactNode` |  | Footer area (typically action buttons) |
| `showCloseButton` | `boolean` | `true` | Its close (×) button, in the top-right (true), as every layer names it. |
| `aria-label` | `string` |  | Its name, for a dialog without a `title`: a screen reader says "dialog" and nothing else without one. In development, a dialog with neither says so in the console. |
| `aria-labelledby` | `string` |  | The id of what names it, where that is not its `title` (a heading of its own in `children`). |
| `closeOnBackdrop` | `boolean` | `true` | Click on backdrop closes the modal (default true) |
| `size` | `sm` · `md` · `lg` · `xl` · `full` | `'md'` | Maximum width of the modal (Tailwind class). ioiti-ui: `xl` for a form with rows of fields, `full` for what is read side by side (two versions of a script). |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Its widths** (`../examples/overlays/dialog/sizes.tsx`): Four widths, and a full one for two things side by side. It settles in from what opened it, keeps the focus, and gives it back.
- **A form** (`../examples/overlays/dialog/form.tsx`): One field and what is wrong with it; the primary button submits the form, busy until the answer comes.
- **A choice to make** (`../examples/overlays/dialog/decision.tsx`): No × and no closing by a click beside it: the reader answers. Escape still closes it.
