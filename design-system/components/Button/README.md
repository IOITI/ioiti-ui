# Button

An action: primary for the one thing a page or a dialog is for, outline and ghost for the others, danger for what removes.

**You provide** the words as `children`, `onClick`; `variant` (`primary` · `secondary` · `outline` · `ghost` · `danger` · `success` · `link`), `size` (`xs` 24px · `sm` 32px · `md` 40px · `lg` 48px · `icon`), `leftIcon` / `rightIcon` (a lucide icon, sized to the words), `pending` with `loadingText` while the action it started is under way, `done` with `doneText` once it is, `disabled`, `fullWidth`; `shortcut`, a key that presses it (`s`, `mod+enter`, `g o`: `useShortcut`'s notation).

```tsx
<Button shortcut="n" leftIcon={<Plus />}>New order</Button>
<Button onClick={() => save.mutate(form)} disabled={!changed}
  pending={save.isPending} loadingText="Saving" done={save.isSuccess} doneText="Saved">Save</Button>
```

- One primary button per page or dialog. Its fill is `primary` (ink), the accent's `brand` where one is chosen, its gradient for a gradient accent (Bloom, Lagoon, Aurora, Dusk, Golden hour).
- An action whose outcome shows nowhere else on the page (a save, a test sent) says it itself: `done`, the mutation's own `isSuccess`. As the action ends, a check is drawn beside `doneText` for 1.5 s, at full strength even once the button is disabled, and a screen reader hears it. Its width holds from the start, so nothing beside it moves. A toast instead where the button goes with its dialog: never both.
- What leads somewhere is a link drawn as a button (`ButtonLink`, or `buttonClassName()` on a link), never a button that navigates.
- Its words say what it does ("Pause the imports"). An icon-only button is `size="icon"` with an `aria-label`, or an `IconButton`.
- `xs` sits on a line of text or a table's row; `sm` beside a section's heading; `md` on its own.
- Its words give way to the next ones in a fade, and it dims in one while it works. Without `done`, its width glides to `loadingText` in 320 ms; in a table, at once.
- What is done again and again on a page has a key of its own, `shortcut`: approve, the next one, save. Two or three a page, no more to learn. A letter alone may be heard by mistake, from who dictates for one (WCAG 2.1.4): let it be turned off (`shortcut={keys ? 'a' : undefined}`), or take keys with ⌘ or Ctrl, which are heard while text is typed too.

## Accessibility

The browser's own button, named by its words. `pending`, it is said busy; `done`, a screen reader hears `doneText`. A key of its own is said with its name (`aria-keyshortcuts`), listed in its words by `ShortcutsDialog` (`?`), and leaves the focus where it is.

| Key | What it does |
|---|---|
| Enter, Space | Presses it |
| Its `shortcut` | Presses it wherever the focus is, once however long it is held; not while it is disabled or pending, nor from under a dialog, nor while text is typed but with ⌘ or Ctrl. A key that what has the focus takes for itself (Enter on another button, an arrow on a slider) stays its own |
| Alt, held | Shows beside each button in sight the key that presses it, but while text is typed |
