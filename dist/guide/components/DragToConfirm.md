# DragToConfirm

The slide on its own: an action confirmed by dragging the thumb to the end of its track, or by Enter once it has the focus.

**You provide** `label` (`Slide to confirm` by default, in IoitiProvider's language), `confirmedLabel`, `onConfirm`; `tone` (a `StatusTone`: `neutral` · `info` · `success` · `warning` · `danger`), or `actionType` (`delete` · `archive` · `confirm` · `submit` · `unlock` · `continue`), which picks the thumb's icon and, without a `tone`, the tone; `size` (`sm` 40px · `md` 48px · `lg` 56px); `autoResetDelay` (2500 ms; `0` keeps it confirmed) with `onReset`, `isConfirmed`, `icon` / `confirmedIcon`, `disabled`, `haptic`.

```tsx
<DragToConfirm label="Slide to send" confirmedLabel="Sent" tone="info" autoResetDelay={2500} />
```

- In a dialog, use `ConfirmAction`, which puts it under what will happen. A plain, quick action is a `Button`.
- Let go before the end (85% of the track), the thumb goes back.
- Its tones are the design's (the recipes' `negative` for danger, `warning`, `info`, `positive` for success) over a neutral track; neutral is grey on its way, `positive` once confirmed. It is at most `max-w-sm` wide.
- Let go near its end, the thumb and its fill go on to it together and the check is drawn there; let go before, they come back.

## Accessibility

Its thumb is a slider named by its `label`, that says how far it is dragged, then `confirmedLabel` once done; disabled, it is said so and is no stop of the keyboard. A button out of sight confirms too, for a screen reader's own way through the page.

| Key | What it does |
|---|---|
| Enter, Space | On the thumb: confirms, as the slide to the end does |
| ←, → | Nothing: on a slider they would mean a little further, never all the way |

## Import

```tsx
import { DragToConfirm } from 'ioiti-ui'
```

## Props

### DragToConfirm

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | Label shown along track. ioiti-ui: "Slide to confirm" in the provider's language by default. |
| `confirmedLabel` | `string` |  | Label shown upon completion. ioiti-ui: "Confirmed ✓" in the provider's language by default. |
| `actionType` | `delete` · `archive` · `confirm` · `submit` · `unlock` · `continue` | `'confirm'` | Action archetype |
| `tone` | `neutral` · `info` · `success` · `warning` · `danger` |  | Its tone, a StatusTone: `neutral`, `info`, `success`, `warning`, `danger`; without one, its `actionType`'s (`danger` to delete, `warning` to unlock, `info` to submit, `neutral` otherwise). |
| `size` | `sm` · `md` · `lg` | `'md'` | Size variant |
| `icon` | `ReactNode` |  | Custom idle icon |
| `confirmedIcon` | `ReactNode` |  | Custom confirmed icon |
| `isConfirmed` | `boolean` |  | Controlled confirmed state |
| `onConfirm` | `() => void` |  | Callback fired on confirmation reach |
| `onReset` | `() => void` |  | Callback fired when reset back to start |
| `autoResetDelay` | `number` | `2500` | Reset to start automatically after completion delay (ms). Pass 0 to disable. |
| `disabled` | `boolean` | `false` | Disabled state |
| `haptic` | `boolean` | `true` | Enable haptic vibration feedback on confirmation |
| `className` | `string` |  | Custom track class name |

## Examples

Each is a file, written as an application would write it.

- **Its tones** (`../examples/actions/drag-to-confirm/variants.tsx`): Dragged to the end, or Enter once it has the focus. Arrow keys do not confirm.
- **Sizes and actions** (`../examples/actions/drag-to-confirm/sizes.tsx`): Its action type chooses its icon and words; its size follows the room.
- **Disabled** (`../examples/actions/drag-to-confirm/disabled.tsx`): Not yet possible: still readable, not draggable.
