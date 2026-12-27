# NotificationBell

What happened while the page was open, newest first, each leading to where it is dealt with; what is urgent beats once.

**You provide** `notifications` (`[{ id, message, detail?, timestamp, read, href?, tone?, action? }]`, `tone` being `neutral` · `info` · `success` · `warning` · `danger`, `timestamp` a `Date` said from now or words), `onMarkAsRead`; `onMarkAllAsRead`; `footer`; `loading` while they are read; `error` (`true` or your words) with `onRetry`; `showCount`; `open` / `defaultOpen` with `onOpenChange`; `triggerClassName`.

```tsx
<NotificationBell notifications={items} onMarkAsRead={markRead} onMarkAllAsRead={markAllRead}
  loading={isPending} error={isError} onRetry={refetch} />
```

- Never "No notifications" before it knows: `loading` shows rows to come, `error` says they could not be read, with a Try again.
- An entry with an `href` is a link (the application's); followed, it is marked read and the list closes. Its list is a layer of the page, placed under the bell; a press elsewhere closes it.
- Give each entry a `tone`: an unread one without it is drawn as `danger`, whose dot beats once as it is shown. An error is `negative`.
- It sits at the end of the top bar, drawn as an `IconButton`. Under glass its list is `glass-float`.
- In the bar of a phone (the `end` of `AppShell`'s `phoneBar`), its list opens in the bar, its title and Read all in the bar's own row, each entry a link as wide as the bar. The bell gives its room up while a page is read.
- An entry that comes makes room in the list, one that goes closes it up, and the digits of the count roll.

## Accessibility

The bell is named by what is unread ("3 unread notifications", or "Notifications") and says whether its list is open. The list is a dialog ("Notifications"), not modal, which says it is reading them while `loading`. An entry that leads somewhere is a link; Read all, Close and each entry's Mark as read are buttons. A button that goes once pressed (an entry read, or every one) leaves the focus in the list: on the first control of an entry after its own, else on the list itself, whose keys stay its own. Entries taller than the list scroll in it: while they hold no control (every one read, none leading anywhere), the list is a stop of the keyboard of its own, a region named "Notifications" whose arrows scroll it; none while they fit, or hold a control, which Tab reaches.

| Key | What it does |
|---|---|
| Enter, Space | On the bell: opens the list, the focus on its first control |
| Tab, Shift+Tab | Through its buttons and its entries' links, then onto its entries while they scroll holding none; past its ends, closes the list, the focus back on the bell |
| ↓, ↑, Page Down, Page Up, Home, End | On the entries: scroll them |
| Enter | On an entry's link: follows it, marks it read and closes the list |
| Enter, Space | On Mark as read: marks the entry read, the focus on the next entry's link or button, else on the list. On Read all: marks them all read, the focus on the list |
| Escape | Closes the list, the focus back on the bell |

## Import

```tsx
import { NotificationBell } from 'ioiti-ui'
```

## Props

### NotificationBell

| Prop | Type | Default | What it does |
|---|---|---|---|
| `notifications` | `Notification[]` | required | List of notifications. |
| `onMarkAsRead` | `(id: string) => void` | required | Handler when an item is marked as read. |
| `onMarkAllAsRead` | `() => void` |  | Optional handler to mark all as read. |
| `open` | `boolean` |  | Its panel open, held by the page (told of each change by `onOpenChange`). |
| `defaultOpen` | `boolean` | `false` | Its panel open at first, the bell holding it then; closed by default. |
| `onOpenChange` | `(open: boolean) => void` |  | Open state change handler. ioiti-ui: told of every change, whoever holds it. |
| `showCount` | `boolean` | `true` | Show numeric counter inside red badge. Default is true. |
| `linkComponent` | `ElementType` |  | What draws an entry's link; the application's (LinkProvider) by default. |
| `footer` | `ReactNode` |  | Under the list (a setting of the notifications, that only the latest are shown). |
| `loading` | `boolean` | `false` | The notifications are still being read: said in place of the list while there is none (never "No notifications right now", which is not known yet). |
| `error` | `ReactNode` |  | They could not be read: what went wrong (`true`: "The notifications could not be read.", in the provider's language), in place of the list while there is none, above it otherwise (the list is then the last one read). |
| `onRetry` | `() => void` |  | Reads them again: a "Try again" beside the error. |
| `triggerClassName` | `string` |  | The trigger's own look, to sit with the buttons around it. |
| `className` | `string` |  | Custom CSS class names. |

## Examples

Each is a file, written as an application would write it.

- **What happened** (`../examples/top-bar/notification-bell/items.tsx`): Newest first, each leading where it is dealt with and marked read once followed; only what is urgent pulses. Mark all as read; a footer under the list.
- **Reading, failed, empty** (`../examples/top-bar/notification-bell/states.tsx`): While they are read it says so; when they could not be, it says that, with a Try again; never “No notifications” before it knows.
- **A dot, without a count** (`../examples/top-bar/notification-bell/quiet.tsx`): showCount={false}: that there is something unread, not how much.
