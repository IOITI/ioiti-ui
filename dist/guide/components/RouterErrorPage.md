# RouterErrorPage

What a route shows when it fails (`ioiti-ui/react-router`, a route's `errorElement`): its loader threw, its page threw as it drew, or its code failed to load. A 404 is the page not found, a 401 or a 403 a page the person may not see, anything else an `ErrorState` whose Try again runs the route again.

**You provide** nothing but its place, a route's `errorElement`; `report={false}` where the application reports the router's errors itself (`RouterProvider`'s `onError`): `IoitiProvider`'s `onError` is told of each once otherwise.

```tsx
const router = createBrowserRouter([{
  element: <RouterRoot />,
  errorElement: <RouterErrorPage />, // the last resort, outside the shell
  children: [
    { path: '/sign-in', element: <SignInPage /> },
    { element: <RouterAppShell menu={MENU} />,
      children: [{ errorElement: <RouterErrorPage />, // every page, in the shell
        children: [{ index: true, element: <HomePage /> }, { path: 'orders/:id', loader: loadOrder, element: <OrderPage /> },
          { path: '*', element: <NotFoundPage /> }] }] },
  ],
}])
```

- On a route without a path under `RouterAppShell`'s, holding every page: a page that fails shows what went wrong in the shell, which stays, its menu still leading elsewhere. On the root as well, the last resort for what fails outside the shell (the sign-in page): a page of its own there.
- A loader says what is wrong by the response it throws: `throw data(null, { status: 404 })` for a record that does not exist (the page not found, which suggests the entry its address is under); 401 or 403 for a page the person may not see, without Try again, which would change nothing.
- Try again runs the route again, its loaders and its page (`useRevalidator`); a part of the application that failed to load (a new version published since the page was opened) is reloaded instead.
- The router's catches what a page throws as it draws before AppShell's boundary does, which catches it where no route has an `errorElement`. Either tells `IoitiProvider`'s `onError`, once.
- It needs a data router (`createBrowserRouter`), as `RouterLeaveGuard` does. Without React Router, AppShell's boundary and `ErrorState` say the same.

## Import

```tsx
import { RouterErrorPage } from 'ioiti-ui/react-router'
```

## Props

### RouterErrorPage

| Prop | Type | Default | What it does |
|---|---|---|---|
| `report` | `boolean` | `true` | Whether the error is told to IoitiProvider's `onError` (once): yes, unless the application reports the router's errors itself (RouterProvider's `onError`). |
| `signIn` | `{ href: string; label?: string }` |  | Where a person signs in, for a 401 (a session that ended): a link, "Sign in" in the provider's language unless its `label` says otherwise, in place of the way home. Without it, the way home. |
| `focusOnMount` | `boolean` |  | Its heading takes the focus as it appears, as a page's does: yes, but in a shell drawn in a part of a page (which names no tab), and `false` where a router is drawn in a part of a page. |

## Examples

Each is a file, written as an application would write it.

- **A loader that failed** (`../examples/shell/router-error-page/loader-fails.tsx`): Open the orders: their loader throws the first time (the server answered 500), and the page says what went wrong in the shell, which stays. Try again runs the route again, which loads. A router of its own, in memory, drawn in a box.
- **A 404 or a 403, from a loader** (`../examples/shell/router-error-page/not-found.tsx`): A loader throws the server’s answer. 404 for an order that is not there (Order 2026-0017): the page not found, which suggests the entry its address is under. 403 for a page the account may not see (Team): no Try again, which would change nothing.
