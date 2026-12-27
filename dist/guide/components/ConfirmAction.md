# ConfirmAction

The last step before an action that matters: a dialog that says what will happen, in the user's words, then asks for a gesture: a slide for what cannot be taken back, a plain button for the protective direction.

**You provide** `open` / `onOpenChange` (or `defaultOpen`), `onClose` (told too as it closes), `onConfirm`, `title`, `description` (exactly what will happen), `confirmLabel` (the slider's words, or the button's with `gesture="button"`); `warning` (what is at stake, said first), `gesture` (`slide` by default · `button`), `doneLabel` (`Done`), `workingLabel` (`Working…`), `cancelLabel` (`Cancel`) (by default in IoitiProvider's language), `pending` while the action runs, `blocked` while the description asks for something first (a box ticked), `error` (the action's error as it is, or words of the page's own).

```tsx
<ConfirmAction open={open} title="Delete this project"
  description="The project, its 42 files and their history are removed for everyone."
  warning="This cannot be undone." confirmLabel="Slide to delete" doneLabel="Deleted"
  pending={remove.isPending} error={remove.error} onConfirm={() => remove.mutate()} onOpenChange={setOpen} />
```

- The slide is for what puts something at risk or cannot be undone; pausing, which must be quick, is `gesture="button"`. Its words say the action ("Pause the imports"), never "OK".
- The slider is a `DragToConfirm` in the `warning` tone: dragged to the end, or Enter once it has the focus. The warning is an `Alert` in the `warning` tone, the description in `text-secondary`.
- While `pending`, it cannot be closed; an `error` shows in a `danger` alert, said as the application says it (IoitiProvider's `describeError`), with a fresh slider.
- One dialog at a time, in the document's body; Cancel closes it.

## Accessibility

A `Dialog` named by its `title`: the focus moves into it, Tab stays in it, and the focus goes back to what opened it. The warning is said at once, as an alert, and so is an `error` as it comes. The slide is a `DragToConfirm`: a slider named by `confirmLabel` that says how far it is dragged, then `doneLabel` (or `workingLabel` while `pending`) once done.

| Key | What it does |
|---|---|
| Tab, Shift+Tab | The next of its controls, or the one before, round from its last to its first |
| Enter, Space | On the slider: confirms, as the slide to its end does |
| Escape | Closes it, unless the action is under way (`pending`) |

## Import

```tsx
import { ConfirmAction } from 'ioiti-ui'
```

## Props

### ConfirmAction

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | `boolean` |  | Open, held by the page (told of each change by `onOpenChange`, of its closing by `onClose`). |
| `defaultOpen` | `boolean` | `false` | Open at first, the dialog holding it then (Cancel and Escape close it); closed by default. |
| `onOpenChange` | `(open: boolean) => void` |  | Told of every change, whoever holds it: `false` when Cancel, Escape, its backdrop or its × closes it. |
| `title` | `string` | required |  |
| `description` | `ReactNode` | required | Exactly what will happen, in the user's terms. |
| `confirmLabel` | `string` | required | Text on the slider, e.g. "Slide to send"; with `gesture="button"`, the text of the button. |
| `warning` | `ReactNode` |  | What is at stake, said first ("This sends the order to the live account."). Nothing by default. |
| `gesture` | `slide` · `button` | `'slide'` | How it is confirmed. The slide is for what puts something at risk or cannot be taken back. A plain button is for the protective direction (pausing), which has to be quick: `confirmLabel` is then the text of that button. |
| `doneLabel` | `string` |  | Shown on the slider once it is done ("Saved", "Sent"...): "Done" in the provider's language by default. |
| `workingLabel` | `string` |  | Shown on the slider while the action is under way: "Working…" in the provider's language by default. |
| `cancelLabel` | `string` |  | The button that closes it: "Cancel" in the provider's language by default. |
| `pending` | `boolean` | `false` | What it confirms is under way: the slider says so, and nothing closes the dialog meanwhile. |
| `blocked` | `boolean` | `false` | The gesture waits for something the description asks first (a box ticked). |
| `error` | `unknown` |  | Why the action failed: words of the page's own, or the error itself (a mutation's `error`, as it is), said as the application says it (IoitiProvider's `describeError`). The slider is then offered again. |
| `onConfirm` | `() => void` | required | Told when the gesture is done (the slider at its end, or the button pressed). |
| `onClose` | `() => void` |  | Told when Cancel, Escape, its backdrop or its × closes it (never while `pending`). |

## Examples

Each is a file, written as an application would write it.

- **Slide, for what cannot be undone** (`../examples/actions/confirm-action/slide.tsx`): What will happen, in the user’s words, then a gesture: the slide for what cannot be taken back.
- **A button, for the protective direction** (`../examples/actions/confirm-action/button.tsx`): Pausing, stopping, blocking: quick, a plain button.
- **Refused, or not allowed** (`../examples/actions/confirm-action/refused.tsx`): What the server answered stays in the dialog (error); blocked says why the action cannot be taken now.
