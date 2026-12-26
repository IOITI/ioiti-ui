# TextLink

A link made of words, through the application's router: underlined in text, underlined under the pointer in a list, quiet as a panel's way further.

**You provide** `href` (the path), the words as `children`; `variant` (`inline` by default · `hover` · `quiet`); `reloadDocument` for an address the server answers and the router does not know (a sign-out, a file).

```tsx
<p className="text-sm">Read <TextLink href="/foundations/usable-by-all">the rules</TextLink> before writing a page.</p>
<TextLink href="/components/tables" variant="quiet">View all</TextLink>
```

- `inline` in running text: underlined, in the accent's `brand-text` where one is chosen. `hover` where every name in a list or a table is a link: its words are the title of the page it opens, and grow into it (`data-page-name`, which another link may say). `quiet` for a panel's "View all": `text-xs`, `muted-foreground`, `foreground` under the pointer.
- It is drawn by the application's link (`LinkProvider`), a plain `<a>` without one: opened in another tab with ⌘ or Ctrl. A link drawn as a button is a `ButtonLink`.

## Import

```tsx
import { TextLink } from 'ioiti-ui'
```

## Props

### TextLink

| Prop | Type | Default | What it does |
|---|---|---|---|
| `href` | `string` | required | Where it leads. |
| `reloadDocument` | `boolean` | `false` | Its page is loaded from the server: a plain `<a>`, not the application's link, as `ButtonLink`'s. For an address the server answers and the router does not know (a sign-out, a file); followed as written. |
| `variant` | `inline` · `hover` · `quiet` | `'inline'` |  |

And what a `<a>` takes.

## Examples

Each is a file, written as an application would write it.

- **In running text** (`../examples/navigation/text-link/inline.tsx`): inline, the default: underlined, in the accent’s colour where one is chosen. Its words say where it leads, never “here”.
- **In a list or a table** (`../examples/navigation/text-link/in-a-list.tsx`): hover, where every name is a link: underlined under the pointer only, so that a column of them reads as names.
- **A panel’s way further** (`../examples/navigation/text-link/panel-action.tsx`): quiet, in a panel’s header: small and muted until hovered, the “View all” of a list cut short.
