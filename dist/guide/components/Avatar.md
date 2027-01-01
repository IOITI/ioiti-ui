# Avatar

A person, as their picture or their initials, named for a screen reader; `AvatarGroup` overlaps several, each named in a hint and the rest said as +N.

**You provide** `name`, `src` (optional picture), `size` (`xs` · `sm` · `md` · `lg`), `hint`; for `AvatarGroup`, `label`, `people` (`[{ name, src? }]`), `max`.

```tsx
<AvatarGroup label="Who works on the order" max={3} people={team} />
```

- Initials sit on a quiet fill; their colour never codes anything.
- Its picture fades in over the initials once it is loaded.

## Import

```tsx
import { Avatar, AvatarGroup } from 'ioiti-ui'
```

## Props

### Avatar

| Prop | Type | Default | What it does |
|---|---|---|---|
| `name` | `string` | required | Whose it is: its initials are drawn from it, and a screen reader hears it. |
| `src` | `string` |  | A picture, from the application's own origin; the initials where there is none, or it fails. |
| `size` | `xs` · `sm` · `md` · `lg` | `'md'` |  |
| `hint` | `boolean` | `false` | The name in a hint, the avatar a stop of the keyboard to show it. |
| `className` | `string` |  |  |

### AvatarGroup

| Prop | Type | Default | What it does |
|---|---|---|---|
| `people` | `{ name: string; src?: string }[]` | required |  |
| `max` | `number` | `4` | The avatars shown before "+N" says how many more. |
| `size` | `xs` · `sm` · `md` · `lg` | `'md'` |  |
| `label` | `string` |  | The group's name for a screen reader: "Who works on it"; the provider's language's "People" by default. |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Sizes and initials** (`../examples/top-bar/avatar/sizes.tsx`): A person as their initials, the first letters of their first two words, named for a screen reader. With hint, the name in a hint and the avatar a stop of the keyboard.
- **With a picture** (`../examples/top-bar/avatar/picture.tsx`): From the application’s own origin; where it fails to load, the initials again.
- **A group, and more** (`../examples/top-bar/avatar/group-and-more.tsx`): Overlapping, each named in a hint; past max, the rest said as +N. Its label names the group for a screen reader.
- **In a list** (`../examples/top-bar/avatar/in-a-list.tsx`): Beside a name, at the size of the line: who placed an order, who works on it.
