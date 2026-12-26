# Hint

What a control means, or why it is disabled: shown on hover, on keyboard focus and on a tap (the pointer can rest on it, Escape hides it), and read by screen readers as the control's description.

**You provide** `content` (the words) and the control as `children`; `wrap` around a disabled control, or one that is not a button, so the hint still has something to hang on.

```tsx
<Hint content="Choose two to four runs to compare them" wrap>
  <Button size="sm" disabled>Compare</Button>
</Hint>
```

- Never a `title` attribute: it shows on no phone, no keyboard and no disabled control.
- One short sentence; what the control does is its own label, the hint says what more there is to know.
- From one control to the next, it opens at once, from where the one before it was; the first alone waits.

## Accessibility

Its words are its control's description, read with the control whether the hint shows or not. With `wrap`, the wrapper is a stop of the keyboard, for a control that takes no focus (a disabled one): its hint is still reached.

| Key | What it does |
|---|---|
| Tab | Onto the control, or its wrapper: shows the hint. Away: hides it |
| Escape | Hides it, the focus staying where it is |

## Import

```tsx
import { Hint } from 'ioiti-ui'
```

## Props

### Hint

| Prop | Type | Default | What it does |
|---|---|---|---|
| `content` | `ReactNode` | required |  |
| `children` | `ReactElement` | required |  |
| `side` | `top` · `right` · `bottom` · `left` | `'top'` |  |
| `wrap` | `boolean` | `false` | For what takes no focus of its own: a disabled control (which takes no pointer either: the wrapper gets its hover and its tap) or a plain text. The wrapper then takes the focus, so that a keyboard reaches the hint too. |
| `className` | `string` |  | The classes of the span around it: a full-width field keeps its width (`flex w-full`). |

## Examples

Each is a file, written as an application would write it.

- **On a control** (`../examples/overlays/hint/controls.tsx`): What more there is to know of a control, its label saying what it does: shown on hover, on keyboard focus and on a tap, read as its description.
- **Why it is disabled** (`../examples/overlays/hint/disabled.tsx`): A disabled control takes neither the pointer nor the focus: wrap gives the hint a wrapper that does. A title would show on none of a phone, a keyboard or a disabled control.
- **On words, on a field** (`../examples/overlays/hint/text.tsx`): Words take no focus of their own: wrap makes them a stop of the keyboard. A full-width field keeps its width (className).
- **Its sides** (`../examples/overlays/hint/sides.tsx`): On top by default; on the side asked, or the other one when there is no room.
