# StateSummary

The states the user must not miss, in one control of the top bar: the gravest one's words in its tone, how many more, and a dot while all is well. It opens on every state, each a link to where it is dealt with.

**You provide** `items` (`[{ id, tone, icon?, label, detail?, href? }]`, `tone`, a `StatusTone` or `ok`, from the gravest: `danger` to fix · `warning` to watch · `success` good news · `info` worth knowing, asking nothing · `neutral` to know, asking nothing · `ok`); optionally `label` (`State`, its name), `okLabel` (`All good`), `footer` (a link to the page where they all are).

```tsx
<AppShell … topBarChips={
  <StateSummary
    items={[
      { id: 'bank', tone: expired ? 'danger' : 'ok', icon: <KeyRound />, label: expired ? 'Sign in again' : 'Bank connected', href: '/settings/bank' },
      { id: 'live', tone: live ? 'ok' : 'neutral', label: live ? 'Live updates' : 'Polling' },
    ]}
    footer={<TextLink href="/services" variant="quiet">Every service</TextLink>} />
} />
```

- In `AppShell`'s `topBarChips`, where several `StateChip`s would take the top bar's room. One state alone that applies now and then is still a `StateChip`.
- The pill takes the gravest tone (the `StateChip`'s washes); under 1280px its icon and how many stand out, from 1280px the gravest's words and "+N" (its words are longer than a StateChip's, which shows them from 1024px). `info`, `neutral` and `ok` stand out only once it is opened: a dot in their tone, the gravest quiet state's words (an `info`'s, then a `neutral`'s) or `okLabel` from 640px.
- Its button is named by the words it shows, then how many of each tone stand out ("State: Payments down (1 to fix, 1 to
  watch)", or the one state's words): a screen reader hears them, a person speaking to the computer says them.
- Opened (a `Popover`, in `document.body`), the states that stand out come first, the gravest first, then the quiet ones in grey; a state followed closes it, one opened in another tab leaves it open; Escape gives the focus back.
- `gravestTone(items)` says the gravest tone of a list, `ok` for none.
- In the bar of a phone (`AppShell`'s `phoneBar`), it is its icon and how many stand out, opens in the bar, and gives its room up while a page is read unless something stands out.
- The digits of a count that changes roll, and its chip glides to its width.

## Import

```tsx
import { StateSummary } from 'ioiti-ui'
```

## Props

### StateSummary

| Prop | Type | Default | What it does |
|---|---|---|---|
| `items` | `StateItem[]` | required | The states, each while it applies; the quiet ones too (all is well, a fallback), said once it is opened. |
| `label` | `string` |  | Its name: the button's, before what it says ("State: Payments down"), and the panel's; the provider's language's by default ("State"). |
| `okLabel` | `string` |  | What it says while nothing stands out and nothing is said quietly (`info`, `neutral`); the provider's language's by default ("All good"). |
| `footer` | `ReactNode` |  | Under the states, in the panel: a link to the page where they all are. |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **In the top bar** (`../examples/top-bar/state-summary/in-the-top-bar.tsx`): Several states in one control after the trail: the gravest in its words and tone, how many more, a dot while all is well. Opened, each state leads where it is dealt with, the quiet ones after; a link under them.
- **Its tones** (`../examples/top-bar/state-summary/its-tones.tsx`): Something to fix (danger), to watch (warning), good news (success); something to know that asks nothing (neutral), grey in its words; all well (ok), a dot.
