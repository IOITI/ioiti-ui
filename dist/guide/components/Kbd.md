# Kbd

The keys of a shortcut, as this computer writes them and its language names them: ⌘ on an Apple computer, Ctrl elsewhere; Shift and Enter in English, Maj and Entrée in French (IoitiProvider's language); a sequence is one key, then the next.

**You provide** `keys` in the shortcut's notation (`"mod+k"`, `"mod+shift+p"`, `"g o"`), or the key's name as `children` (`<Kbd>Esc</Kbd>`: the application's own word, written as given; `keys="escape"` is named in the language).

```tsx
<span className="inline-flex items-center gap-2">Search <Kbd keys="mod+k" /></span>
```

- Write `mod`, never ⌘ or Ctrl yourself: the component chooses for the reader's computer.
- ⌘K opens a palette that only leads somewhere; ⌘B folds the sidebar. Do not take these for anything else.

## Import

```tsx
import { Kbd } from 'ioiti-ui'
```

## Props

### Kbd

| Prop | Type | Default | What it does |
|---|---|---|---|
| `keys` | `string` |  | The keys of a shortcut, as `useShortcut` takes them: `mod+k` (⌘K on an Apple computer, Ctrl K elsewhere), `shift+?`, `g o` (G, then O). |
| `children` | `ReactNode` |  | A key named as it is, where there are no `keys`: `<Kbd>Esc</Kbd>` (`keys="escape"` names it in the provider's language). |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **One key** (`../examples/code/kbd/single-keys.tsx`): A key by its name (Esc), or in the shortcut’s notation, drawn as this computer writes it: ↵, the arrows.
- **Keys held together** (`../examples/code/kbd/combinations.tsx`): The keys of a shortcut, as this computer writes them: ⌘ on an Apple computer, Ctrl elsewhere. Write mod, never ⌘ or Ctrl yourself.
- **One key, then the next** (`../examples/code/kbd/sequences.tsx`): A sequence is one key, then the next; in a sentence, it sits on its line.
