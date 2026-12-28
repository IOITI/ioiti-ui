# ShortcutsDialog

The list of the application's keyboard shortcuts, by group, on `?`: those registered with `useShortcut` where they mean something, and those of the page's buttons, while they are on the page.

**You provide** `shortcut` on a `Button`, an `IconButton` or a `ButtonLink`; and shortcuts of no button with `useShortcut(keys, handler, { description, group, enabled, allowInInputs, control })`, `keys` being a combination (`mod+k`: ⌘K or Ctrl K) or a sequence (`g f`: G, then F). Inside `AppShell` the dialog is drawn for you (`shortcutsDialog={false}` for none); elsewhere `ShortcutsDialog` with `open` / `defaultOpen` and `onOpenChange`, `title` (`Keyboard shortcuts`), `keys` (`?`; `null` when a button of yours opens it).

```tsx
useShortcut('g f', () => navigate('/forms'), { description: 'Go to the forms', group: 'Navigation' })
<ShortcutsDialog open={open} onOpenChange={setOpen} keys={null} />
```

- Keys without ⌘ or Ctrl wait while text is typed (`allowInInputs` for an editor's own), and every key waits while a dialog is open, but those of its own buttons.
- A button's is listed in its own words, under "On this page"; Alt held shows it beside the button. `control`, the ref of a control of the application's own, does the same for it.
- A shortcut without a `description` works and is not listed; a `handler` of `null` lists one heard by someone else (a component's own ⌘B).
- One dialog at a time. `surface`, `radius-2xl`, `shadow-elevated`; groups in `text-secondary`, rows apart by `border`, keys drawn by `Kbd`.

## Accessibility

A `Dialog` named by its title ("Keyboard shortcuts"): the focus moves into it, and back to what had it as it closes. Each group is a heading, each shortcut what it does and its keys, said in words ("Command K", "G then O").

| Key | What it does |
|---|---|
| ? | Opens it, once a shortcut is listed, and closes it; not while text is typed, nor while another dialog is open |
| Escape | Closes it |

## Import

```tsx
import { ShortcutsDialog } from 'ioiti-ui'
```

## Props

### ShortcutsDialog

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | `boolean` |  | Open, held by the page (told of each change by `onOpenChange`). |
| `defaultOpen` | `boolean` | `false` | Open at first, the dialog holding it then; closed by default. |
| `onOpenChange` | `(open: boolean) => void` |  | Told of every change, whoever holds it: its keys open it and close it, as Escape does. |
| `title` | `string` |  | Its title; the provider's language's by default ("Keyboard shortcuts"). |
| `keys` | `string \| null` | `'?'` | The key that opens it; `null` for none (a button of the application's opens it). |

## Examples

Each is a file, written as an application would write it.

- **From a button** (`../examples/top-bar/shortcuts-dialog/from-a-button.tsx`): Shortcuts registered where they mean something (useShortcut), listed by group: a sequence (G, then F) leads to another page. The application’s list opens on ?, this one from its button.
- **Heard while its part is there** (`../examples/top-bar/shortcuts-dialog/while-there.tsx`): A combination (⌘⇧E) is heard in a field too; a key alone waits while text is typed. Turned off (enabled), a shortcut is neither heard nor listed.
