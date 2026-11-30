# NotFoundState

The page of a record that does not exist (its API answered 404): the 404's picture, what is missing, the way home and back, named in the trail and the tab as any page is.

**You provide** `title`, `description`; `name` (what the trail and the tab call it, the title by default), `parents` (`[{ label, href }]`, as `PageHeader` takes them), `suggestions` (up to three `{ label, href, description }`), `pathname` (the shell's by default), `home` (`{ href, label }`, `Back to home` at `/` by default; `null` for none), `back` (`{ label }`, `Previous page`; `null` for none), `focusOnMount` (`false` where it is drawn in a part of a page: its heading takes the focus otherwise).

```tsx
<NotFoundState title="This invoice does not exist." description="Invoice 2026-9999 was never made, or it was removed."
  name="Invoice not found"
  suggestions={[{ label: 'Invoices', href: '/invoices', description: 'Every invoice, newest first' }]} />
```

- `NotFoundPage` is the router's catch-all (`path: '*'`): "There is no page here.", an address under an entry of the menu suggesting that entry.
- `NotFound` is the page under both, for a 404 outside the shell: `errorCode`, `title`, `description`, `path`, `suggestions`, `homeHref` / `homeLabel`, `showBack`, `parallax`, `footer`, its actions as `children`.
- Home is a link; Previous page is a step back in the tab's history (`useNavigateTo()`). The heading takes the focus as the page comes, for a screen reader.
- The picture keeps its own colours (orange, white, blue glass) in both themes; the words are ink and `muted-foreground`. A list with nothing in it yet is an `EmptyState`, not a 404.

## Import

```tsx
import { NotFoundState, NotFoundPage, NotFound } from 'ioiti-ui'
```

## Props

### NotFoundState

| Prop | Type | Default | What it does |
|---|---|---|---|
| `title` | `string` | required | The heading. |
| `description` | `ReactNode` | required |  |
| `name` | `string` | `title` | What the trail of the top bar and the tab call the page: the heading, unless said otherwise. |
| `parents` | `Crumb[]` |  | The pages between its entry of the menu and itself, as PageHeader takes them. |
| `suggestions` | `NotFoundSuggestion[]` |  | Up to three pages that may be what was looked for. |
| `pathname` | `string` |  | The address shown: the shell's by default, else the window's. |
| `home` | `{ href: string; label: string } \| null` |  | The way home, a link: "Back to home" (`/`), in the provider's language, by default; `null` for none. |
| `back` | `{ label: string } \| null` |  | The way back, a step back in this tab's history: "Previous page", in the provider's language, by default; `null` for none. |
| `focusOnMount` | `boolean` | `true` | Its heading takes the focus as it appears, which a screen reader says: for a page that is none. `false` where it is drawn in a part of a page (a tab, a sheet), the focus left where it is. `true` by default. |

### NotFoundPage

| Prop | Type | Default | What it does |
|---|---|---|---|
| `title` | `string` |  | The heading. |
| `description` | `ReactNode` |  |  |
| `name` | `string` |  | What the trail of the top bar and the tab call the page: the heading, unless said otherwise. |
| `parents` | `Crumb[]` |  | The pages between its entry of the menu and itself, as PageHeader takes them. |
| `suggestions` | `NotFoundSuggestion[]` |  | Up to three pages that may be what was looked for. |
| `pathname` | `string` |  | The address shown: the shell's by default, else the window's. |
| `home` | `{ href: string; label: string } \| null` |  | The way home, a link: "Back to home" (`/`), in the provider's language, by default; `null` for none. |
| `back` | `{ label: string } \| null` |  | The way back, a step back in this tab's history: "Previous page", in the provider's language, by default; `null` for none. |
| `focusOnMount` | `boolean` |  | Its heading takes the focus as it appears, which a screen reader says: for a page that is none. `false` where it is drawn in a part of a page (a tab, a sheet), the focus left where it is. `true` by default. |

### NotFound

| Prop | Type | Default | What it does |
|---|---|---|---|
| `errorCode` | `string` | `"404"` |  |
| `badgeLabel` | `string` |  | Above the heading; "Error 404", in the provider's language, by default. |
| `title` | `string` |  | The heading; the provider's language's by default ("This page took a wrong turn."). |
| `description` | `ReactNode` |  | Under the heading; the provider's language's by default ("The requested page doesn't exist or may have moved."). |
| `actionLabel` | `string` |  | The words of the way home ("Go back home", in the provider's language, by default), `homeLabel`'s too. |
| `onAction` | `() => void` |  |  |
| `homeHref` | `string` | `"/"` |  |
| `homeLabel` | `string` |  |  |
| `showBack` | `boolean` | `true` |  |
| `backLabel` | `string` |  | The words of the way back ("Go back", in the provider's language, by default), `secondaryActionLabel`'s too. |
| `secondaryActionLabel` | `string` |  |  |
| `onBack` | `() => void` |  |  |
| `onSecondaryAction` | `() => void` |  |  |
| `children` | `ReactNode` |  |  |
| `path` | `string \| null` |  | The missing path, shown in a small chip. Left undefined it's read from window.location.pathname after mount (the query string is never shown). Pass `null` to hide it. |
| `suggestions` | `NotFoundSuggestion[]` |  | Up to 3 helpful destinations |
| `LinkComponent` | `ElementType` |  | Pass next/link (or your router's Link) so navigation stays client-side. ioiti-ui: the application's link (LinkProvider) by default. |
| `parallax` | `boolean` | `true` | Pointer parallax on the illustration (desktop, default true) |
| `footer` | `ReactNode` |  |  |
| `className` | `string` | `""` |  |
| `focusOnMount` | `boolean` | `true` | Its heading takes the focus as it appears, so that a screen reader says the page is none: right for a page that replaces the page (the router's catch-all, a record the server does not have), wrong for one drawn in a part of a page (a tab, a sheet), where the focus is someone else's. `true` by default. |

## Examples

Each is a file, written as an application would write it.

- **A record that is not there** (`../examples/states/not-found-state/record.tsx`): A page whose record does not exist (its API answered 404): what is missing, pages it may have been, the way home and back. Its heading takes the focus on a page of its own; drawn in a part of a page, as here, focusOnMount={false} leaves it.
- **An address that is no page** (`../examples/states/not-found-state/catch-all.tsx`): NotFoundPage, the router’s catch-all: an address under an entry of the menu suggests that entry.
- **Outside the shell** (`../examples/states/not-found-state/outside-the-shell.tsx`): NotFound, the page under both, for a 404 with no shell around it: its own actions, a line at its foot.
