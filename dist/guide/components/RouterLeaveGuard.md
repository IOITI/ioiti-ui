# RouterLeaveGuard

Asks before a page is left with changes not saved: another page of the application (a dialog, Stay or Leave), or the tab closed or reloaded (the browser's own question). Beside a `SaveBar`, with the same `when`.

**You provide** `when` (there is something to lose); `within` (the address under which the page's views share one draft: `/settings` for `/settings/mail` and `/settings/billing`), `allowed(pathname)` (where it may go without asking: the sign-in page a lapsed session is sent to); `title`, `message`, `stayLabel`, `leaveLabel`.

```tsx
<SaveBar open={dirty} message="1 unsaved change" onDiscard={discard} onSave={save} />
<RouterLeaveGuard when={dirty} allowed={(pathname) => pathname === '/sign-in'} />
```

- A change of the query or of the part shown is no leaving. Nothing listens while `when` is false.
- It needs a data router (`createBrowserRouter`), whose navigations can wait; it is in `ioiti-ui/react-router`.
- It asks in a small `Dialog`: Leave is destructive, Stay the primary button; Escape stays.

## Import

```tsx
import { RouterLeaveGuard } from 'ioiti-ui/react-router'
```

## Props

### RouterLeaveGuard

| Prop | Type | Default | What it does |
|---|---|---|---|
| `when` | `boolean` | required | Whether leaving the page would lose something: changes not saved. |
| `within` | `string` |  | The address under which the changes are kept, the page's own views (`/settings` for `/settings/mail` and `/settings/billing`, which share one draft): going from one to another is no leaving. |
| `allowed` | `(pathname: string) => boolean` |  | An address the page may go to without asking, whatever is lost: the sign-in page a lapsed session is sent to, where staying would save nothing. |
| `title` | `string` |  | The dialog's question; the provider's language's by default ("Leave without saving?"). |
| `message` | `ReactNode` |  | What is lost; the provider's language's by default ("The changes on this page are not saved: leaving it loses them."). |
| `stayLabel` | `string` |  | The button that stays; the provider's language's by default ("Stay"). |
| `leaveLabel` | `string` |  | The button that leaves; the provider's language's by default ("Leave"). |

## Examples

Each is a file, written as an application would write it.

- **Unsaved changes, guarded** (`../examples/shell/router-leave-guard/unsaved.tsx`): Beside a SaveBar, with the same when: another page of the application asks first (Stay or Leave), a tab closed or reloaded the browser’s own question. A change of the query alone is no leaving.
- **Where it lets the page go** (`../examples/shell/router-leave-guard/allowed.tsx`): The sign-in page a lapsed session is sent to is let through (allowed): staying would save nothing. The page’s own views that share its draft are no leaving either (within). Its words can be the page’s.
