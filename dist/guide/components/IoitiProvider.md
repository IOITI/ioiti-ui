# IoitiProvider

What every page of an application needs, put once around its router: the theme (the system's, or the one chosen), the motion as the system asks, the registry of its keyboard shortcuts, and its name, which ends the title of every tab.

**You provide** `appName` ("Orders · My App" in a tab), `themeStorageKey` (where the choice is kept: one key per application; the Vite plugin's by default), `reducedMotion` (`user` · `always` · `never`), the router as `children`. Alone, `ThemeProvider` holds the theme (`storageKey`, `children`), and `LinkProvider` gives every component the application's link (`component`, given `href` and the props of an `<a>`; `navigate`, which follows an address from code).

```tsx
createRoot(document.getElementById('root')!).render(
  <IoitiProvider appName="My App" themeStorageKey="my-app.theme">
    <RouterProvider router={router} />
  </IoitiProvider>,
)
```

- Once, around everything, the sign-in page included: `ThemeToggle`, `LookPicker` and `UserMenu`'s appearance read it (`useTheme()`), `useShortcut` registers in it, `PageHeader` names the tab with it.
- With React Router, `RouterRoot` (`ioiti-ui/react-router`) adds the router's links and the toasts under it; without, put `LinkProvider` and `ToastProvider` there yourself.
- The Vite plugin's script writes the theme on `<html>` before the first paint (`ioiti({ themeStorageKey })`): give the provider the same key, or none.
- Reduced (the system's setting, or `always`), movement goes and fades stay: framer-motion's and the stylesheets' alike.
- `onError` is told once of every error a page shows in place of itself (AppShell's boundary, an `ErrorBoundary`, `RouterErrorPage`), with where it was caught: send it to the application's error tracker.

## Import

```tsx
import { IoitiProvider, ThemeProvider, LinkProvider } from 'ioiti-ui'
```

## Props

### IoitiProvider

| Prop | Type | Default | What it does |
|---|---|---|---|
| `appName` | `string` |  | The application's name, which ends the title of every tab ("Orders · My App"). |
| `themeStorageKey` | `string` |  | Where the theme chosen is kept in the browser: one key per application. By default the key the pre-paint script was given (`ioiti({ themeStorageKey })` in vite.config), else `ioiti.theme`. |
| `reducedMotion` | `user` · `always` · `never` | `'user'` | Animations reduced as the system asks (`user`, the default), always, or never: framer-motion's, and the stylesheets' too (a change of page, the loops of spinners, `motion-safe:` and `motion-reduce:`). Reduced, movement goes and fades stay. |
| `onError` | `ErrorReporter` |  | Told of every error a page shows instead of itself: one AppShell's boundary caught, or an ErrorBoundary, or the router's error page (RouterErrorPage). Its place to report it: the application's error tracker, its server's log. Once per error, with where it was caught (`source`) and, from a boundary, the components it was thrown in. |
| `describeError` | `ErrorDescriber` |  | How an error is said to a person, where the package says one (QueryState, ErrorText, ConfirmAction, an action's toast): a sentence of the application's own for those it knows (`409`: "Saved by someone else meanwhile: open it again"), or nothing for the error's own message. Written once for the application, not at each page. |
| `locale` | `string` | `DEFAULT_LOCALE` | The locale the interface speaks and writes in (BCP 47: "en-GB", "fr-FR", "en-US"): how its numbers, amounts and dates are written, the day its calendars' weeks start on, its clock. `en-GB` by default. The words are the catalogue's (`messages`): give both. |
| `messages` | `MessagesOverride` |  | The package's words: a language's catalogue (`fr` from `ioiti-ui/locales/fr`), or some words of an application's own (`{ date: { today: 'Now' } }`), given over English's. A constant, not an object written in the render. |
| `weekStartsOn` | `0` · `1` · `2` · `3` · `4` · `5` · `6` |  | The day the calendars' weeks start on (0 Sunday, 1 Monday): the locale's by default. |
| `hourCycle` | `h23` · `h12` |  | A clock of 24 hours ("h23") or 12 ("h12"): the locale's by default. |
| `children` | `ReactNode` | required |  |

### ThemeProvider

| Prop | Type | Default | What it does |
|---|---|---|---|
| `storageKey` | `string` |  | Where the choice is kept in this browser: one key per application. By default the key the pre-paint script was given (its tag's `data-storage-key`), else `ioiti.theme`. |
| `children` | `ReactNode` | required |  |

### LinkProvider

| Prop | Type | Default | What it does |
|---|---|---|---|
| `component` | `ElementType` |  | What draws a link, given `href` and the props of an `<a>`: the router's (`RouterLink` of `ioiti-ui/react-router`). A plain `<a>` without one. |
| `navigate` | `NavigateTo` |  | Follows an address from code (a palette's Enter, a 404's "Previous page"). The window's without one. |
| `children` | `ReactNode` | required |  |

## Examples

Each is a file, written as an application would write it.

- **Around the router** (`../examples/shell/ioiti-provider/around-the-router.tsx`): Once, around the whole application: the theme, the motion as the system asks, the keyboard shortcuts, and its name, which ends the title of every tab.
- **The theme, read and set** (`../examples/shell/ioiti-provider/theme.tsx`): What it holds for any component below it (useTheme): the preference, the theme shown, the accent and the material, and their setters. Here, this gallery’s own: a choice changes it.
- **Its parts, alone** (`../examples/shell/ioiti-provider/parts-alone.tsx`): An entry without it (a page served apart, a widget) takes what it needs: ThemeProvider for the theme, under the application’s key; LinkProvider for the links, here one that says where it would go instead of going.
