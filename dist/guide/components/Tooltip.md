# Tooltip

The tooltip under `Hint`: it comes from the side asked, or the other one when there is no room, its arrow on its trigger.

**You provide** `content` and one element as `children`; `side` (`top` · `right` · `bottom` · `left`, `top` by default), `align` (`start` · `center` · `end`); `delayDuration` (ms, `150`), `offset` (px, `8`), `showArrow`; `wrapperClassName` (a full-width field keeps its width); `forceOpen` to show it in a design preview.

```tsx
<Tooltip content="On the right" side="right">
  <Button size="sm" variant="outline">right</Button>
</Tooltip>
```

- Pages use `Hint`, which is built on it. Never a `title` attribute.
- It shows on hover, on keyboard focus and on a tap; Escape, a tap elsewhere or a scroll hides it. The pointer can go onto it: it waits 120 ms once the pointer has left its trigger, and stays while the pointer is over it.
- It floats in the document's body, kept on the screen: `surface`, `border`, `text-primary`, `shadow-elevated`, `radius-md`; `glass-float` under glass.
- Formerly `DirectionalTooltip`, removed in 1.0: `npx ioiti-ui-codemod` rewrites it.
- From one to the next, the hint is there at once, from where the one before it was; the first alone waits.

## Accessibility

Its words describe its trigger, read with it whether the tooltip shows or not; the tooltip itself is hidden from screen readers, never said twice. It is no stop of the keyboard: its trigger is.

| Key | What it does |
|---|---|
| Tab | Onto its trigger: shows it, after `delayDuration`. Away: hides it |
| Escape | Hides it, the focus staying on its trigger |

## Import

```tsx
import { Tooltip } from 'ioiti-ui'
```

## Props

### Tooltip

| Prop | Type | Default | What it does |
|---|---|---|---|
| `children` | `ReactElement` | required | Trigger element(s) |
| `content` | `ReactNode` | required | Tooltip content |
| `side` | `top` · `right` · `bottom` · `left` | `'top'` | Preferred side; may be flipped if there's no space (auto by default) |
| `align` | `start` · `center` · `end` | `'center'` | Alignment along the side |
| `delayDuration` | `number` | `150` | Delay before showing, in ms |
| `showArrow` | `boolean` | `true` | Whether to show an arrow |
| `offset` | `number` | `8` | Offset from the trigger in px |
| `className` | `string` |  |  |
| `wrapperClassName` | `string` |  | The classes of the span around the trigger (a full-width field keeps its width). |
| `forceOpen` | `boolean` | `false` | Force the tooltip to always be visible (for design previews) |

## Examples

Each is a file, written as an application would write it.

- **Its sides** (`../examples/overlays/tooltip/sides.tsx`): The tooltip under Hint: on the side asked, or the other one when there is no room, its arrow on its trigger. Hint is what pages use.
- **Aligned on its trigger** (`../examples/overlays/tooltip/align.tsx`): Along the side it is on: on the trigger’s start, its centre or its end.
- **Delay, distance, arrow** (`../examples/overlays/tooltip/timing.tsx`): 150 ms before it shows, 8 px away, with its arrow: each can be changed, for a design preview more than a page.
