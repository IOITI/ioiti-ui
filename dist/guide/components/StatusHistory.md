# StatusHistory

The uptime strip: one block per slot of time, coloured by its state, and the whole said in words for a screen reader.

**You provide** `slots` (`[{ status, at }]`, the oldest first: `status` as `StatusBadge`'s, `at` the slot's time as read, "14:00"), `label` (what it is the history of); `unit` (`{ one, other }`, hour and hours by default); `summary` to say it in your own words; `scale` (its two ends, "24 h ago" and "Now").

```tsx
<StatusHistory label="API, the last 24 hours" slots={hours} scale={['24 h ago', 'Now']} />
```

- Up is `positive`, degraded `warning`, down `negative`, unknown and disabled the foreground at 15% and 10%. A block whose state changes fades from one colour to the other. As a slot of time passes, told by the slots' `at`, the strip moves along by its block.
- A screen reader hears one picture: "API, the last 24 hours: 23 hours up, 1 degraded at 14:00", the worst states first. The blocks take no focus.
- In a `Panel` that says what runs; a `StatusBadge` says its state now.

## Import

```tsx
import { StatusHistory } from 'ioiti-ui'
```

## Props

### StatusHistory

| Prop | Type | Default | What it does |
|---|---|---|---|
| `slots` | `StatusHistorySlot[]` | required | One slot of time each, the oldest first. |
| `label` | `string` | required | What the strip is the history of ("API, the last 24 hours"): its name for a screen reader. |
| `unit` | `StatusHistoryUnit` |  | What one slot is called, and more than one, in the application's language: hour and hours in the provider's by default. |
| `summary` | `string` |  | The strip in words, in place of the one written from its slots ("23 hours up, 1 degraded at 14:00"). |
| `scale` | `[string, string]` |  | What its two ends stand for, written under it ("24 h ago", "Now"). |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **A day, an hour a block** (`../examples/figures/status-history/day.tsx`): One block per slot of time, coloured by its state. A screen reader hears it in words: how long it was up, then each other state with when it was.
- **A month, a day a block** (`../examples/figures/status-history/days.tsx`): unit names the slot (day, days) for the words a screen reader hears; scale says what the two ends stand for.
- **In a panel, said your way** (`../examples/figures/status-history/in-a-panel.tsx`): In a Panel that says what runs; summary says the strip in the page’s own words. Unknown and switched off are greys.
