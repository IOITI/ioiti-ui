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
