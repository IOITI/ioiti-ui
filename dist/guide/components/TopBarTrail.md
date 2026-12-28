# TopBarTrail

Where the page is, in the top bar of every page: Home, the section, the entry of the menu, and for a page deeper than the menu the pages between and its name. `AppShell` draws it; `PageTrailProvider` holds what it is made from.

**You provide** for `PageTrailProvider`: `menu`, `pathname`, the frame as `children`; a page gives its name with its `PageHeader` (`title`, `parents`, `name`), or `usePageName(title, parents)`. For `TopBarTrail`: `home` (`{ label, href }`; `Home` at `/` by default).

```tsx
<PageTrailProvider menu={MENU} pathname={location.pathname}>
  <header className="flex h-14 items-center border-b border-border px-4"><TopBarTrail /></header>
  <PageHeader title="Order 2026-0042" parents={[{ label: 'November', href: '/orders?month=11' }]} />
</PageTrailProvider>
```

- Whole on a wide screen while it fits the room the top bar leaves it (the page's own name may be cut short, not the steps before it); otherwise its last two steps; on a phone, the step before the page alone, a link back.
- A section has no page: its step is no link. A section without a heading, or a menu with `trailSections: false`, has no step at all.
- An entry under another (`parent`) goes through it. Until a deeper page has said its name, its step is `…`.
- A step is known by its address: those that stay are still, the new one comes from its side.

## Accessibility

A navigation landmark ("Breadcrumb") of the browser's own links, the page shown said current. The whole trail, where it does not fit, is still laid out to be measured, out of sight and out of reach of the keyboard and of screen readers: they reach the steps shown.

## Import

```tsx
import { TopBarTrail, PageTrailProvider } from 'ioiti-ui'
```

## Props

### TopBarTrail

| Prop | Type | Default | What it does |
|---|---|---|---|
| `home` | `{ label: string; href: string }` |  | The trail's first step: Home (`/`), in the provider's language, by default. |

### PageTrailProvider

| Prop | Type | Default | What it does |
|---|---|---|---|
| `menu` | `Menu` | required |  |
| `pathname` | `string` | required |  |
| `search` | `string` | `''` | The address's query (`?tab=open`), for a menu whose entries say some. |
| `tabTitle` | `boolean` |  | Whether its pages name the browser's tab (PageHeader): yes, unless it is inside another (a shell drawn in a page, a demo: the page around it names the tab). |
| `children` | `ReactNode` | required |  |

## Examples

Each is a file, written as an application would write it.

- **A page deeper than the menu** (`../examples/shell/top-bar-trail/deeper-page.tsx`): Made from the menu and the address (PageTrailProvider): Home, the section, the entry; an entry under another goes through it; a page deeper than the menu adds its parents and its name, which its PageHeader gives.
- **When the room runs out** (`../examples/shell/top-bar-trail/narrow.tsx`): Whole while it fits the room the top bar leaves it; narrower, its last two steps; on a phone, the step before the page alone, a link back. Its first step can be named (home).
