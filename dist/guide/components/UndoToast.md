# UndoToast

A removal offered with an Undo instead of a question: the toast counts down, and nothing is sent before its time runs out.

**You provide** `open`, `title` ("2 files removed"; without one it says "Done", and says so to its developer in development), `description`; `onUndo`, `onDismiss`; `duration` (ms, `5000` by default); `undoLabel` (`Undo`), `restoredMessage` (shown after Undo, `Restored successfully` by default), these words in IoitiProvider's language; `tone` (a `StatusTone`: `neutral` by default, its icon a bin · `info` · `success` · `warning` · `danger`); `position` (`bottom-center` by default); `showProgress`; `icon`; `wrapperClassName`.

```tsx
<UndoToast open={open} title="2 files removed" description="Removed for good in a few seconds" duration={8000}
  onUndo={() => setRestored(true)} onDismiss={() => setOpen(false)} />
```

- `onDismiss` comes after an Undo too: send the removal only when `onUndo` has not come first.
- Its time runs on under the pointer and stops while the keyboard is in it, the time to reach Undo.
- For what cannot be taken back, ask first with `ConfirmAction`. For a plain result, a toast from `useToast()`.
- Its countdown bar is the text's colour, the accent's `brand` under an accent; under glass it is `glass-float`.
- A screen reader says it as it comes, Undo with it: its frame is a live region there before its words (`status`, `alert` for a `danger`, said at once).
- Undone, its words give way to what was done, in its place.

## Import

```tsx
import { UndoToast } from 'ioiti-ui'
```

## Props

### UndoToast

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | `boolean` | `true` | Visibility state |
| `title` | `string` |  | Toast message title (e.g. "File deleted"). ioiti-ui: what was done, which only the application knows: without one, "Done" in the provider's language (EasyUI's "Project archived"), and in development the toast says so in the console. |
| `description` | `string` |  | Secondary description or metadata. ioiti-ui: "Changes will be permanent in a few seconds" in the provider's language by default. |
| `undoLabel` | `string` |  | Undo action button label. ioiti-ui: "Undo" in the provider's language by default. |
| `restoredMessage` | `string` |  | Restored state message when Undo is triggered. ioiti-ui: "Restored successfully" in the provider's language by default. |
| `duration` | `number` | `5000` | Duration in milliseconds before automatic dismissal |
| `tone` | `neutral` · `info` · `success` · `warning` · `danger` | `'neutral'` | What was done, a StatusTone (its icon): `neutral` by default (a bin: a removal), `info`, `success`, `warning`; `danger`, read out at once. |
| `position` | `top-left` · `top-center` · `top-right` · `bottom-left` · `bottom-center` · `bottom-right` | `'bottom-center'` | Toast screen placement |
| `onUndo` | `() => void` |  | Callback fired when user clicks Undo |
| `onDismiss` | `() => void` |  | Callback fired when toast finishes timer or is closed |
| `showProgress` | `boolean` | `true` | Whether to show the countdown bar |
| `icon` | `ReactNode` |  | Custom icon |
| `className` | `string` |  | Custom class name |
| `wrapperClassName` | `string` |  | Classes for the positioned wrapper, e.g. to clear a bar fixed at the bottom (as Toast's). |

## Examples

Each is a file, written as an application would write it.

- **A removal to undo** (`../examples/feedback/undo-toast/remove.tsx`): An Undo instead of a question: nothing is sent before the time runs out. The time runs on under the pointer; it stops while the keyboard is in the toast, the time to reach Undo.
- **Tones and words** (`../examples/feedback/undo-toast/variants.tsx`): Its tone follows what was done; its Undo and what it says once undone can be said in the page’s words.
- **Positions and countdown** (`../examples/feedback/undo-toast/positions.tsx`): Bottom centre by default; the countdown bar can go, the time stays.
