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

## Import

```tsx
import { Button } from 'ioiti-ui'
```

## Props

### Button

| Prop | Type | Default | What it does |
|---|---|---|---|
| `pending` | `boolean` | `false` | An action under way, started by this button (a save, a send): its spinner and `loadingText` shown, and it cannot be pressed again meanwhile (`loading` is for content not there yet). |
| `done` | `boolean` |  | The action is done (a mutation's `isSuccess`): as it becomes so, or as `pending` ends with it, a check is drawn beside `doneText` for a moment, then the button is itself again. Not for one done before the button was drawn. Given, true or false, the button is as wide as the widest of its words from the start: nothing beside it moves. |
| `children` | `ReactNode` |  | Button content |
| `variant` | `default` · `primary` · `secondary` · `outline` · `ghost` · `danger` · `success` · `link` · `gradient` | `'primary'` | Visual presentation style |
| `size` | `xs` · `sm` · `md` · `lg` · `icon` | `'md'` | Dimension scale |
| `loadingText` | `string` |  | Text or element displayed during loading |
| `doneText` | `string` |  | What it says once done ("Saved"), heard by a screen reader too. Without it the check stands before the button's own words, and what was done is to be said elsewhere. |
| `leftIcon` | `ReactNode` |  | Icon placed before the button children |
| `rightIcon` | `ReactNode` |  | Icon placed after the button children |
| `fullWidth` | `boolean` | `false` | Expand button to fill 100% of container width |
| `shortcut` | `string` |  | A key that presses it, written as `useShortcut` takes them (`s`, `mod+enter`, `g o`): once however long it is held, in the dialog that holds the button too, not while it is disabled or pending, nor while text is typed but with ⌘ or Ctrl. A screen reader says it with its name, `ShortcutsDialog` lists it in its words, and Alt held shows it beside it. |

And what a `<button>` takes.

## Examples

Each is a file, written as an application would write it.

- **Variants** (`../examples/actions/button/variants.tsx`): Primary for the one action a page or a dialog is for; outline and ghost for the others; danger for what removes; success for what completes.
- **Sizes** (`../examples/actions/button/sizes.tsx`): xs on a line of text or a row of a table, sm beside a section’s heading, md on its own, lg alone on a page. Its icon is as tall as its words, at every size.
- **With an icon** (`../examples/actions/button/icons.tsx`): An icon before the words says what kind of action it is; after them, where it leads or that it opens more. Icon alone: size="icon" with an aria-label, or an IconButton.
- **Busy and disabled** (`../examples/actions/button/states.tsx`): Busy, it says what it does and cannot be pressed twice; disabled, it says why in a Hint beside it rather than in a title.
- **Done** (`../examples/actions/button/done.tsx`): done, a mutation’s isSuccess: as its action ends, a check is drawn beside “Saved” for a moment, though nothing is left to press it for. Its width is the same throughout, so nothing beside it moves.
- **A key of its own** (`../examples/actions/button/own-key.tsx`): shortcut, for what is done again and again on a page: the key presses the button, seen pressed, once however long it is held. ? lists it in the button’s own words, and Alt held shows each key beside its button.
- **Words longer than its room** (`../examples/actions/button/long-words.tsx`): Held narrower than its words, they end in an ellipsis and its icons stay whole; fullWidth fills a narrow column (a phone’s form).
