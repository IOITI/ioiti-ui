# SaveBar

The bar of unsaved changes, at the bottom of the page while there are any: what there is to save, Discard and Save, and why it cannot be saved yet.

**You provide** `open` (there is something to save), `message` ("1 unsaved change"; `Unsaved changes` by default, in IoitiProvider's language as are Save and Discard), `onSave`, `onDiscard` (no Discard without it), `pending` while the save is on its way, `saveDisabled` with `error` (why it cannot be saved, or why the last save failed); `saveLabel`, `discardLabel`, other actions as `children`, `label`.

```tsx
<SaveBar open={limit !== saved} message="1 unsaved change" pending={saving}
  saveDisabled={limit === null} error={limit === null && 'The daily limit needs a value: an empty one cannot be saved.'}
  onDiscard={() => setLimit(saved)} onSave={save} />
```

- It stays in sight as the page scrolls, at the foot of the page's column (above the bar of a phone, `AppShell`'s `phoneBar`), and the toasts rise above it. A screen reader hears it once as it comes, an `error` at once.
- Closed as its `pending` ends, it says "Saved" for a second, its check drawn, then leaves: no toast beside it. Discarded, or closed without a save, it leaves at once. A save that failed keeps it `open`, with its `error`.
- With `RouterLeaveGuard` (`ioiti-ui/react-router`), leaving the page with changes asks first.
- It floats: `surface`, `border`, `radius-xl`, a large shadow; `glass-float` under glass. The error is in `negative`; Save is the primary button, Discard a ghost one.

## Import

```tsx
import { SaveBar } from 'ioiti-ui'
```

## Props

### SaveBar

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | `boolean` | required | Shown while there is something to save. |
| `message` | `ReactNode` |  | What there is to save: "3 unsaved changes"; the provider's language's "Unsaved changes" by default. |
| `onSave` | `() => void` | required |  |
| `onDiscard` | `() => void` |  | Gives up the changes; no Discard button without it. |
| `pending` | `boolean` | `false` | The save is on its way: Save says so, and neither Save nor Discard can be pressed meanwhile. Closed as it ends, the bar says "Saved" for a second before it leaves. |
| `saveDisabled` | `boolean` | `false` | Save cannot be pressed: what there is to save is not valid yet (say why in `error`). |
| `error` | `ReactNode` |  | Why it cannot be saved, or why the last save failed: said at once to a screen reader. |
| `saveLabel` | `string` |  | The Save button's words; the provider's language's by default ("Save"). |
| `discardLabel` | `string` |  | The Discard button's words; the provider's language's by default ("Discard"). |
| `children` | `ReactNode` |  | Other actions, before Discard and Save. |
| `label` | `string` |  | Its name for a screen reader; the provider's language's by default ("Unsaved changes"). |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Unsaved changes** (`../examples/layout/save-bar/unsaved.tsx`): At the bottom of the page while there is something to save: what, Discard and Save, and why it cannot be saved yet (empty the limit). It stays in sight as the page scrolls; the toasts rise above it. Saved, it says so for a second, then leaves.
- **A save that failed** (`../examples/layout/save-bar/failed.tsx`): What the server answered stays in the bar, said at once to a screen reader, until the next try: here the first save fails.
- **Its states** (`../examples/layout/save-bar/states.tsx`): Saving (its buttons wait), not valid yet (Save disabled, the reason in error), with another action before Discard, and words of the page’s own.
