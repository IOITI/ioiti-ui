# RouterRoot

The root route of an application on React Router (`ioiti-ui/react-router`): every link of ioiti-ui goes through the router, and the toasts are shown. `RouterAppShell` is the layout route of the pages in the shell; `RouterLink` is the link both give the components.

**You provide** for `RouterRoot`: nothing (its child routes are its outlet), or `children`; `toastWrapperClassName` to move the toasts (above a bar fixed at the bottom of a page: `bottom-20`). For `RouterAppShell`: `AppShell`'s props but the address (`menu`, `appDetail`, `sidebarFooter`, `topBarChips`, `topBarEnd`, `isWide`, `pageOf`…), its pages its child routes or `children`. `RouterLink` takes `href` and the props of an `<a>`.

```tsx
const router = createBrowserRouter([{
  element: <RouterRoot />,
  children: [
    { path: '/sign-in', element: <SignInPage /> },
    { element: <RouterAppShell menu={MENU} appDetail="v1.2.0" />,
      children: [{ index: true, element: <HomePage /> }, { path: 'orders', element: <OrdersPage /> }, { path: '*', element: <NotFoundPage /> }] },
  ],
}])
```

- The only part of ioiti-ui that imports React Router: the core works without a router, or with another one given to `LinkProvider`.
- A data router (`createBrowserRouter`), under `IoitiProvider`: `RouterLeaveGuard` needs one. The sign-in page and the pages outside the shell stand beside `RouterAppShell`, under `RouterRoot`.
- A plain click is the router's; with ⌘ or Ctrl, the browser opens another tab. A link to a part of the page shown (`#rules`) is a plain `<a>`: the browser scrolls what holds it and keeps the query, which the router's link would drop.

## Import

```tsx
import { RouterRoot, RouterAppShell, RouterLink } from 'ioiti-ui/react-router'
```

## Props

### RouterRoot

| Prop | Type | Default | What it does |
|---|---|---|---|
| `children` | `ReactNode` |  | The pages; the router's child routes (`<Outlet />`) by default. |
| `toastWrapperClassName` | `string` |  | Classes of the toasts' frame, to move them (above a bar fixed at the bottom of a page: `bottom-20`). |

### RouterAppShell

| Prop | Type | Default | What it does |
|---|---|---|---|
| `pending` | `boolean` |  | The next page is on its way (a router loading its data or its code: `useNavigation().state === 'loading'`): a thin bar under the top bar, after a moment (a quick change shows nothing), and the page said busy to screen readers. |
| `menu` | `Menu<S>` | required | The application's menu: the sidebar lists it, the trail of the top bar says where the page is in it. |
| `className` | `string` |  | Classes of the frame, which fills the window (`h-dvh`); drawn in a box of a page (a demo): `h-full`. |
| `home` | `{ label: string; href: string }` |  | The first step of the trail: Home (`/`), in the provider's language, by default. |
| `appName` | `string` |  | The name at the top of the sidebar; IoitiProvider's `appName` by default. |
| `appDetail` | `ReactNode` |  | A line under the name (a version: `v1.2.0`). |
| `brandMark` | `ReactNode` |  | The square beside the name; the name's first letter by default. |
| `sidebarHeader` | `ReactNode` |  | In place of the name and its mark, at the top of the sidebar. |
| `sidebarFooter` | `ReactNode` |  | At the bottom of the sidebar, above its Collapse button: a sign-out (SidebarFooterButton). |
| `topBarChips` | `ReactNode` |  | States the user must not miss, after the trail: a StateChip each while they are few, or all of them in one StateSummary; nothing takes room while there is none. |
| `topBarEnd` | `ReactNode` |  | The right end of the top bar (search, notifications…): the theme button by default, `null` for nothing. |
| `phoneBar` | `boolean \| PhoneBarOptions` | `false` | On a phone (under 768px), one bar at the foot of the page, under the thumb, in place of the top bar and of the drawer: where the page is, a step up, the states (`topBarChips`), and the whole menu once it is pressed or drawn up. What opens from it opens in it. `true`, or what else it holds: `PhoneBarOptions`. The window scrolls the page then, which a phone's browser draws under the clock and under its own bar. A wider window keeps its sidebar and its top bar. |
| `isWide` | `(pathname: string) => boolean` |  | The pages that take the whole width (an editor beside its preview, a chart); the others stop at 80rem. |
| `pageOf` | `(pathname: string) => string` |  | Which page an address shows: the page moves (fades out, the next rising in) only between two, and opens at its top. Addresses of one page change it in place, where it was scrolled: its tabs, a record's sheet over its list (`/rules/:id` is `/rules`), a redirect to its first tab. Each address is a page of its own by default. |
| `linkComponent` | `ElementType` |  | What draws the menu's links; the application's (LinkProvider) by default. |
| `defaultCollapsed` | `boolean` |  |  |
| `collapsedStorageKey` | `string` |  | Where the browser keeps the reader's choice of the folded sidebar (the rail: ⌘B, Collapse), so that every page opens it as it was left (`'app.sidebar.collapsed'`); `defaultCollapsed` until a choice is kept. Not kept without it. |
| `shortcutsDialog` | `boolean` | `true` | The list of the keyboard shortcuts registered with a description (useShortcut), on `?`; `false` for none. |
| `tabTitle` | `boolean` |  | Whether its pages name the browser's tab (PageHeader): yes, unless it is drawn inside another shell (a demo in a page, which names the tab itself). |
| `errorFallback` | `ErrorBoundaryProps['fallback'] \| false` |  | What a page that throws as it draws shows in its place, the sidebar and the top bar kept: an ErrorState by default (Try again draws it again; another page clears it). A node, or a function given the error and `reset`; `false` for no boundary of the shell's (the application's own, or the router's error page, catch it then). |
| `children` | `ReactNode` |  | The page; the router's child routes (`<Outlet />`) by default. |

### RouterLink

It takes what a `<a>` takes.

## Examples

Each is a file, written as an application would write it.

- **The root and the shell** (`../examples/shell/router-root/routes.tsx`): RouterRoot is the root route: every link of ioiti-ui goes through the router, and the toasts are shown. RouterAppShell is the layout route of the pages in the shell; a sign-in page stands beside it, outside.
- **The shell at the router’s address** (`../examples/shell/router-root/shell-in-a-box.tsx`): Its menu, its trail and its page follow the address of this gallery, whose router it shares: an entry leads to that page of the gallery. Drawn in a box (className="h-full").
- **The router’s link** (`../examples/shell/router-root/links.tsx`): What every component draws under RouterRoot: another page through the router, opened in another tab with ⌘ or Ctrl; a part of the page shown (#part) a plain link, which the browser scrolls to, the query kept.
