# Button

An action: primary for the one thing a page or a dialog is for, outline and ghost for the others, danger for what removes.

**You provide** the words as `children`, `onClick`; `variant` (`primary` · `secondary` · `outline` · `ghost` · `danger` · `success` · `link`), `size` (`xs` 24px · `sm` 32px · `md` 40px · `lg` 48px · `icon`), `leftIcon` / `rightIcon` (a lucide icon, sized to the words), `pending` with `loadingText` while the action it started is under way, `disabled`, `fullWidth`.

```tsx
<Button leftIcon={<Plus />}>New order</Button>
<Button variant="outline" pending loadingText="Saving">Save</Button>
```

- One primary button per page or dialog. Its fill is `primary` (ink), the accent's `brand` where one is chosen, its gradient for a gradient accent (Bloom, Lagoon, Aurora, Dusk, Golden hour).
- What leads somewhere is a link drawn as a button (`ButtonLink`, or `buttonClassName()` on a link), never a button that navigates.
- Its words say what it does ("Pause the imports"). An icon-only button is `size="icon"` with an `aria-label`, or an `IconButton`.
- `xs` sits on a line of text or a table's row; `sm` beside a section's heading; `md` on its own.

## Import

```tsx
import { Button } from 'ioiti-ui'
```

## Props

### Button

| Prop | Type | Default | What it does |
|---|---|---|---|
| `pending` | `boolean` | `false` | An action under way, started by this button (a save, a send): its spinner and `loadingText` shown, and it cannot be pressed again meanwhile (`loading` is for content not there yet). |
| `children` | `ReactNode` |  | Button content |
| `variant` | `default` · `primary` · `secondary` · `outline` · `ghost` · `danger` · `success` · `link` · `gradient` | `'primary'` | Visual presentation style |
| `size` | `xs` · `sm` · `md` · `lg` · `icon` | `'md'` | Dimension scale |
| `loadingText` | `string` |  | Text or element displayed during loading |
| `leftIcon` | `ReactNode` |  | Icon placed before the button children |
| `rightIcon` | `ReactNode` |  | Icon placed after the button children |
| `fullWidth` | `boolean` | `false` | Expand button to fill 100% of container width |

And what a `<button>` takes.

## Examples

Each is a file, written as an application would write it.

- **Variants** (`../examples/actions/button/variants.tsx`): Primary for the one action a page or a dialog is for; outline and ghost for the others; danger for what removes; success for what completes.
- **Sizes** (`../examples/actions/button/sizes.tsx`): xs on a line of text or a row of a table, sm beside a section’s heading, md on its own, lg alone on a page. Its icon is as tall as its words, at every size.
- **With an icon** (`../examples/actions/button/icons.tsx`): An icon before the words says what kind of action it is; after them, where it leads or that it opens more. Icon alone: size="icon" with an aria-label, or an IconButton.
- **Busy and disabled** (`../examples/actions/button/states.tsx`): Busy, it says what it does and cannot be pressed twice; disabled, it says why in a Hint beside it rather than in a title.
- **Words longer than its room** (`../examples/actions/button/long-words.tsx`): Held narrower than its words, they end in an ellipsis and its icons stay whole; fullWidth fills a narrow column (a phone’s form).
