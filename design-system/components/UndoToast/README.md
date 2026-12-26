# UndoToast

A removal offered with an Undo instead of a question: the toast counts down, and nothing is sent before its time runs out.

**You provide** `open`, `title` ("2 files removed"; without one it says "Done", and says so to its developer in development), `description`; `onUndo`, `onDismiss`; `duration` (ms, `5000` by default); `undoLabel` (`Undo`), `restoredMessage` (shown after Undo, `Restored successfully` by default), these words in IoitiProvider's language; `tone` (a `StatusTone`: `neutral` by default, its icon a bin · `info` · `success` · `warning` · `danger`); `position` (`bottom-center` by default); `showProgress`; `icon`; `wrapperClassName`.

```tsx
<UndoToast open={open} title="2 files removed" description="Removed for good in a few seconds" duration={8000}
  onUndo={() => setRestored(true)} onDismiss={() => setOpen(false)} />
```

- For a row of a list, `useRemoval({ title, onRemove })` does all of it: draw `removal.kept(rows)`, give `removal={removal}` to the `DataTable`, `TableBody`, `LiveList` or `ItemList`, and call `removal.remove(row)`. The row leaves at once and the others close up; undone, it is back in its place, marked. `onRemove` is called once the time is up, the toast is closed, or another row is removed; give back its promise, and the row returns if it fails. The toast is ToastProvider's and stays as the page changes. Close the application before, and nothing is removed.
- `onDismiss` comes after an Undo too: send the removal only when `onUndo` has not come first.
- Its time runs on under the pointer and stops while the keyboard is in it, the time to reach Undo.
- For what cannot be taken back, ask first with `ConfirmAction`. For a plain result, a toast from `useToast()`.
- Its countdown bar is the text's colour, the accent's `brand` under an accent; under glass it is `glass-float`.
- A screen reader says it as it comes, Undo with it: its frame is a live region there before its words (`status`, `alert` for a `danger`, said at once).
- Pushed sideways, or down to its edge, it goes: it is closed, as by its button. Its time stops while it is held, and its words can be selected with a mouse.
- Undone, its words give way to what was done, in its place.
