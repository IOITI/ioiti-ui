# Breadcrumb

Where a page is, from Home; too many steps fold into "…". The top bar draws one on every page (`TopBarTrail`).

**You provide** `items` (`[{ label, href? }]`, the last one the page, without `href`); `separator` (`chevron` · `slash`); `maxItems`.

```tsx
<Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Customers', href: '/customers' }, { label: 'Acme' }]} />
```

- In the shell the trail is built from the menu and `PageHeader`'s `parents`: do not add a second breadcrumb to a page.
- A step is known by its address: those that stay are still, the new one comes from its side.

## Accessibility

A navigation landmark ("Breadcrumb") of the browser's own links, the page shown said current; "…" is a button ("Show hidden pages") that shows the steps it folds, the focus going to the first of them.

## Import

```tsx
import { Breadcrumb } from 'ioiti-ui'
```

## Props

### Breadcrumb

| Prop | Type | Default | What it does |
|---|---|---|---|
| `items` | `BreadcrumbItem[]` | required |  |
| `separator` | `chevron` · `slash` | `"chevron"` |  |
| `maxItems` | `number` | `4` | Collapse the middle into "…" when there are more items than this. |
| `as` | `ElementType` |  | Your router's link, e.g. next/link. ioiti-ui: the application's link (LinkProvider) by default, else <a>. |
| `wrap` | `boolean` | `true` | False keeps the trail on one line (the top bar), each crumb cut short with an ellipsis, the last one first, instead of going to a second line. |

And what a `<nav>` takes.

## Examples

Each is a file, written as an application would write it.

- **Where a page is** (`../examples/navigation/breadcrumb/trail.tsx`): From Home to the page, each step a link but the last, which is the page itself. The top bar draws one on every page: a page does not add a second.
- **Separators** (`../examples/navigation/breadcrumb/separators.tsx`): A chevron by default; a slash for a path the reader thinks of as one (a folder, a repository).
- **Too many steps** (`../examples/navigation/breadcrumb/folded.tsx`): Past maxItems (4 by default), the middle folds into “…”, a button that unfolds it, the focus on the first step it shows.
- **On one line** (`../examples/navigation/breadcrumb/one-line.tsx`): wrap={false}, the top bar’s: in a narrow room the steps are cut short with an ellipsis, the page’s own name first, rather than going to a second line.
