# Toast

The toast under `useToast()`: a short message at the bottom centre, its time running out in a bar, which stops under the pointer and while the keyboard is in it.

**You provide** `open`, `onDismiss`, `title`; `description`; `tone` (a `StatusTone`: `neutral` by default · `info` · `success` · `warning` · `danger`); `action` (`{ label, href }` for a link, `{ label, onClick }` for a button: using it closes the toast); `duration` (ms, `4000` by default); `position` (`bottom-center` by default, or `top-left` · `top-center` · `top-right` · `bottom-left` · `bottom-right`); `showProgress`; `icon`; `wrapperClassName` to lift it above a bar fixed at the bottom.

```tsx
<Toast open={open} onDismiss={() => setOpen(false)} title="Export ready" description="orders-2026-10-26.csv"
  tone="success" action={{ label: 'Open it', href: '/exports/42' }} duration={6000} />
```

- Pages call `useToast()` inside `ToastProvider`, which shows one toast at a time and sets each one's time (a `danger` 8s, one with an action 6s). Use `Toast` alone only for a toast the page drives itself.
- It draws with `surface`, `border`, `text-primary`, `text-secondary` and `shadow-elevated`; the bar is `text-primary` (the accent's `brand` under an accent). Under glass it is `glass-float`.
- It sits above dialogs and sheets and is said by a screen reader as it comes: its frame is a live region there before its words (`status`, `alert` for a `danger`, said at once); in `ToastProvider`, the provider's regions, there from the start, say it. Its close button is named "Close notification", in IoitiProvider's language.
- Formerly `VelocityToast`, removed in 1.0: `npx ioiti-ui-codemod` rewrites it.

## Import

```tsx
import { Toast } from 'ioiti-ui'
```

## Props

### Toast

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | `boolean` | required |  |
| `onDismiss` | `() => void` |  |  |
| `title` | `string` | required |  |
| `description` | `string` |  |  |
| `duration` | `number` | `4000` |  |
| `tone` | `neutral` · `info` · `success` · `warning` · `danger` | `'neutral'` | What it says, a StatusTone (its icon): `neutral` by default, `info`, `success`, `warning`; `danger` for what went wrong, read out at once. |
| `position` | `top-left` · `top-center` · `top-right` · `bottom-left` · `bottom-center` · `bottom-right` | `'bottom-center'` |  |
| `showProgress` | `boolean` | `true` |  |
| `icon` | `ReactNode` |  |  |
| `className` | `string` |  |  |
| `wrapperClassName` | `string` |  | Classes for the positioned wrapper, e.g. to clear a bar fixed at the bottom. |
| `wrapperStyle` | `CSSProperties` |  | The positioned wrapper's style: lifted above a bar at the bottom of the page (ToastProvider). |
| `onExitComplete` | `() => void` |  | Once it has left, its exit played: a queue shows the next one then (ToastProvider). |
| `action` | `ToastAction` |  | One thing to do from the toast, beside its words: a link (`href`) or a button (`onClick`). Using it closes the toast. |
| `linkComponent` | `ElementType` |  | What draws the action's link; the application's (LinkProvider) by default. |

## Examples

Each is a file, written as an application would write it.

- **Driven by the page** (`../examples/feedback/toast/controlled.tsx`): The toast under useToast(), for a page that shows and hides it itself: open and onDismiss, its bar running out.
- **Positions** (`../examples/feedback/toast/positions.tsx`): Bottom centre by default, where pages put no control; the corners and the top for a page whose bottom is taken.
- **Action, icon, no bar** (`../examples/feedback/toast/action.tsx`): A link or a button beside its words (using it closes the toast), its own icon, its own time; showProgress={false} hides the bar, not the time.
