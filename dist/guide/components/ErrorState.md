# ErrorState

What a page, or a part of one, shows in place of itself when it failed: what went wrong, in words for its kind, and the way on (Try again, Reload, home). `ErrorBoundary` keeps a part that throws as it draws from taking the page down with it: the part says it failed, the rest stays.

**You provide** `error` (what was thrown or caught: its kind chooses the words and the way on; in development, its message and stack show under Details); `onRetry` (Try again: a request made again, a boundary's `reset`; no button without it); `title` and `description` (the words of its kind by default); `home` (`{ href, label }`, `Back to home` at `/` on a page; `null` for none, a part's default); `page={false}` for a part of a page; on a page, `name` (what the trail and the tab call it, the title by default), `parents` (as `PageHeader` takes them) and `focusOnMount` (`false` where it is drawn in a part of a page). For `ErrorBoundary`: the part as `children`; `fallback` (a node, or a function given `{ error, reset }`; an `ErrorState` of a part by default), `onError(error, { componentStack })`, `resetKeys` (values which, once one changes, draw the part again).

```tsx
<ErrorBoundary>
  <SalesByShop />
</ErrorBoundary>

<ErrorBoundary fallback={({ error, reset }) => (
  <ErrorState page={false} title="The sales could not be shown" error={error} onRetry={reset} />
)}>
  <SalesByShop />
</ErrorBoundary>
```

- AppShell has one around the page: a page that throws as it draws shows an `ErrorState` in its place, the sidebar and the top bar kept, and another page clears it. With React Router, `RouterErrorPage` shows one for a route whose loader failed too.
- An `ErrorBoundary` goes around a part that may throw on what it does not control (a chart of another service's figures), not around every component: the page has the shell's already.
- Its words follow the error: "Something went wrong" (a part: "This part could not be shown") and Try again; "The server could not be reached" when a request found no network; "This page could not be loaded" and Reload when a part of the application failed to load, a new version published since the page was opened (trying again would load the same). Its icon says the kind in its tone: `negative`, `warning`, `info`.
- A page names the trail and the tab, and its heading takes the focus as it comes, for a screen reader; a part names nothing and is read out where the focus is (`role="alert"`).
- What the shell's boundary, an `ErrorBoundary` or the router's error page catches is told to the application once: `IoitiProvider`'s `onError`, with where it was caught, for its error tracker. The details show in development only: a production build keeps none of them.
- Data a page fetches and could not load is `QueryState`'s (what was on screen stays); a record that does not exist or an address that names nothing, `NotFoundState`; a list with nothing in it, `EmptyState`; an action that failed, `ErrorText` under its button.

## Import

```tsx
import { ErrorState, ErrorBoundary } from 'ioiti-ui'
```

## Props

### ErrorState

| Prop | Type | Default | What it does |
|---|---|---|---|
| `title` | `string` |  | The heading, what failed ("The orders could not be loaded"); by default, words for the kind of error, in the provider's language ("Something went wrong"). |
| `description` | `ReactNode` |  | What happened, and what to do about it; by default, words for the kind of error, in the provider's language. |
| `error` | `unknown` |  | What was thrown or caught. Its kind chooses the words and the way out (a part of the application that failed to load is reloaded, not tried again); in development, its message and stack are under "Details". |
| `onRetry` | `() => void` |  | What tries again (a request made again, a boundary's `reset`): a "Try again" button; none without it. |
| `retrying` | `boolean` |  | Trying again, under way: its button busy, and no second press. |
| `home` | `{ href: string; label: string } \| null` |  | The way home, a link; `null` for none. A page's is "Back to home" (`/`), in the provider's language, by default; a part of a page has none. |
| `page` | `boolean` |  | A page (the default): it names the top bar's trail and the browser's tab, its heading is the page's (level 1), and takes the focus as it appears. `false`: a part of a page (a panel's content), smaller, naming nothing, said to a screen reader where the focus is. |
| `name` | `string` |  | What the trail and the tab call the page, the heading by default (a page only). |
| `parents` | `Crumb[]` |  | The pages between its entry of the menu and itself, as PageHeader takes them (a page only). |
| `focusOnMount` | `boolean` |  | Its heading takes the focus as it appears: a page's does (but in a shell drawn in a part of a page, which names no tab), a part's does not. |
| `headingLevel` | `1` · `2` · `3` · `4` · `5` · `6` |  | The level of its heading: 1 for a page, 3 for a part (under a panel's) by default. |
| `icon` | `ReactNode` |  | In place of the kind's icon, in the neutral tone: a lock for a page the person may not see. |
| `className` | `string` |  |  |

### ErrorBoundary

| Prop | Type | Default | What it does |
|---|---|---|---|
| `children` | `ReactNode` | required |  |
| `fallback` | `ReactNode \| ((props: ErrorFallbackProps) => ReactNode)` |  | What is shown in place of what failed: a node, or a function given the error and `reset`. By default an ErrorState of a part of a page, its Try again drawing it again. |
| `onError` | `(error: unknown, info: { componentStack?: string }) => void` |  | Told of the error as it is caught, with the components it was thrown in; IoitiProvider's `onError` is told too. |
| `resetKeys` | `readonly unknown[]` |  | Values which, once one changes, draw what failed again by themselves: the page's address (AppShell's). |

## Examples

Each is a file, written as an application would write it.

- **A page that failed** (`../examples/states/error-state/page.tsx`): What AppShell shows in place of a page that throws as it draws: what went wrong, Try again and the way home; in development, the error under Details. Its heading takes the focus on a page of its own; drawn in a part of a page, as here, focusOnMount={false} leaves it.
- **A part of a page that failed** (`../examples/states/error-state/part.tsx`): An ErrorBoundary around the part that may throw (a chart of another service’s figures): it says what went wrong in its place, the rest of the page stays. Its Try again draws the part again, which works once its data is whole.
- **A part whose code is gone** (`../examples/states/error-state/reload.tsx`): A part whose code failed to load, a new version published since the page was opened: Reload gets it, in place of Try again, which would load the same.
