# WorldClock

The time of a few cities, as a departures board of dot-matrix characters; small, two of them fit beside a page's title.

**You provide** `cities` (one to five, `[{ id, name, timeZone }]`, an IANA zone each); `title` (`null` for none); `footer` in the page's words; `size` (`md` · `sm`); `format` (`24h` · `12h`; IoitiProvider's clock by default), `showSeconds`, `updateInterval` (1000ms by default).

```tsx
<PageHeader title="Dashboard" actions={
  <WorldClock size="sm" title={null} cities={[
    { id: 'paris', name: 'Paris', timeZone: 'Europe/Paris' },
    { id: 'new-york', name: 'New York', timeZone: 'America/New_York' },
  ]} />
} />
```

- It keeps its own time. A row's characters flip under the pointer, not where motion is reduced; a screen reader hears the times and the cities.
- Its board is a light grey or a dark grey of its own, with a `border`, `radius-xl`; the characters in `text-primary`, the footer in `text-muted`. Under glass it is `glass-card`.
- Give `title` and `footer` in the page's words: the defaults are "World clock" and "N cities / IANA time zones", in sentence case as the page writes them.
- Formerly `AirportMatrixClock`, removed in 1.0: `npx ioiti-ui-codemod` rewrites it.
- A minute that passes rolls its figures; a second is written at once.

## Import

```tsx
import { WorldClock } from 'ioiti-ui'
```

## Props

### WorldClock

| Prop | Type | Default | What it does |
|---|---|---|---|
| `cities` | `WorldClockCity[]` | required | One to five cities, each with its IANA time zone. |
| `format` | `12h` · `24h` |  | 24 hours or 12; the provider's clock by default (IoitiProvider's: 24 hours in en-GB and fr-FR, 12 in en-US). |
| `showSeconds` | `boolean` | `false` | Include seconds in each city time. |
| `updateInterval` | `number` | `1000` | Refresh cadence in milliseconds. Defaults to one second. |
| `title` | `string \| null` |  | The board's heading ("World clock" by default, in the provider's words: `clock.title`); null for none. |
| `footer` | `ReactNode` |  | The board's last line, in the caller's words ("3 cities / IANA time zones" by default, in the provider's). |
| `size` | `md` · `sm` | `'md'` | 'sm', a board for the side of a page's header (EasyUI's characters are up to 20 px wide). |
| `className` | `string` | `''` |  |

## Examples

Each is a file, written as an application would write it.

- **Several cities** (`../examples/dates/world-clock/cities.tsx`): The time of a few cities, as a departures board; a row’s characters flip under the pointer.
- **Small, beside a title** (`../examples/dates/world-clock/beside-a-title.tsx`): size="sm" and no title: two of them fit beside a page’s title.
- **Seconds, in the page’s words** (`../examples/dates/world-clock/seconds.tsx`): showSeconds, a 12-hour time, five cities at most; its title and its footer in the page’s words.
