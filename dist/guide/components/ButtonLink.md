# ButtonLink

A link drawn as a button: what leads to another page, followed through the router and opened in another tab with ⌘ or Ctrl.

**You provide** `href` (the path; `null` for a button that cannot be pressed, there being nowhere to go), the words as `children`; `variant` and `size` as a `Button`'s (`primary` and `md` by default), `leftIcon` / `rightIcon`; `shortcut`, a key that follows it (`right`, `g o`), as a `Button`'s; `pending` while the browser is on its way (a spinner, said busy, a click doing nothing more); `reloadDocument` for an address the server answers and the router does not know (a sign-in through an identity provider, a file).

```tsx
<ButtonLink href="/components/forms">Go to the forms</ButtonLink>
<ButtonLink href={null} variant="outline" size="sm">No day before the first</ButtonLink>
```

- What does something is a `Button`; what leads somewhere is a `ButtonLink`, or a `TextLink` in words.
- It is drawn by the application's link (`LinkProvider`), a plain `<a>` without one: a plain click goes through the router, a click with a modifier is left to the browser.
- It looks and presses as a `Button` does: `primary` (ink) filled, the accent's `brand` where one is chosen.

## Import

```tsx
import { ButtonLink } from 'ioiti-ui'
```

## Props

### ButtonLink

| Prop | Type | Default | What it does |
|---|---|---|---|
| `href` | `string \| null \| undefined` | required | Where it leads. Nothing: a button that cannot be pressed, there being nowhere to go (no day before the first). |
| `reloadDocument` | `boolean` | `false` | Its page is loaded from the server: a plain `<a>`, not the application's link. For an address the server answers, which the router would look for among the application's own pages and not find: a sign-in that sends the browser on to an identity provider (`/api/v1/auth/oidc/gitea/login?next=/w/main`), a file, another application on the same site. The address is followed as written, without the router's base path. |
| `variant` | `default` · `primary` · `secondary` · `outline` · `ghost` · `danger` · `success` · `link` · `gradient` | `'primary'` |  |
| `size` | `xs` · `sm` · `md` · `lg` · `icon` | `'md'` |  |
| `pending` | `boolean` | `false` | On its way, as a `Button`'s: the browser sent on to where it leads (an identity provider). A spinner in place of its icon, said busy, and a click does nothing meanwhile; it stays the link it is, which the browser follows. |
| `leftIcon` | `ReactNode` |  |  |
| `rightIcon` | `ReactNode` |  |  |
| `shortcut` | `string` |  | A key that follows it, as a `Button`'s: `g o`, `left`. Heard while it leads somewhere, said with its name, listed by `ShortcutsDialog`, shown at its corner while Alt is held. |
| `className` | `string` |  |  |

And what a `<a>` takes.

## Examples

Each is a file, written as an application would write it.

- **A link drawn as a button** (`../examples/actions/button-link/variants.tsx`): It goes through the router, and opens in another tab with ⌘ or Ctrl: every variant and size of Button.
- **Nowhere to go** (`../examples/actions/button-link/nowhere.tsx`): Given no address (href={null}), it is a button that cannot be pressed: a “Next day” on the last day.
