# RelativeTime

A moment said from now ("3 min ago", "in 2 h"), kept true as time goes by, its full date in a hint and for a screen reader.

**You provide** `value` (a `Date`, milliseconds or an ISO string); `timeZone` for the full date (the browser's otherwise); `past` for a moment that has happened, taken on a clock a little ahead of this one (a server's).

```tsx
<span>Imported <RelativeTime value={job.finishedAt} timeZone="Europe/Paris" /></span>
<span>Received <RelativeTime value={message.receivedAt} past /></span>
```

- It is said again each second under a minute, each minute under two days, each hour after; every time on a page shares one clock for each precision.
- With `past`, a moment a few seconds ahead is said "0 s ago", never "in 2 s".
- A date that does not move with the clock is written with `formatDateTime`.

## Import

```tsx
import { RelativeTime } from 'ioiti-ui'
```

## Props

### RelativeTime

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `Date \| number \| string` | required | The moment: a `Date`, milliseconds, or an ISO string. |
| `timeZone` | `string` |  | The time zone its full date is written in, in its hint; the browser's otherwise. |
| `past` | `boolean` | `false` | The moment has happened (a last update, a message received), whatever the clocks say: one a little ahead of this one, taken on a server's, is said "0 s ago", not "in 2 s". |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Past and to come** (`../examples/dates/relative-time/ages.tsx`): A moment said from now, kept true as time goes by (each second under a minute, each minute after), its full date in a hint and for a screen reader.
- **A clock ahead of this one** (`../examples/dates/relative-time/past.tsx`): A moment that has happened, taken on a clock a little ahead of this one (a server’s), is said just past with past, never to come.
- **In a list of events** (`../examples/dates/relative-time/in-a-list.tsx`): Each line’s time at its end, in a column of digits of one width; every time on the page shares one clock for each precision.
