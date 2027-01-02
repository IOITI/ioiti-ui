# ToastProvider

Toasts: one at a time at the bottom centre, each for its whole time, shown with `useToast()` from inside `ToastProvider`.

**You provide** `ToastProvider` once around the application (`RouterRoot` includes it); then `toast({ title, description?, tone?, action? })`, `tone` a `StatusTone` (`neutral` by default · `info` · `success` · `warning` · `danger`), `action` a link or a button.

```tsx
const toast = useToast()
toast({ title: 'Settings saved', tone: 'success' })
```

- The title is what was done, in a past participle ("Settings saved", "Project deleted"); one sentence more if needed.
- What went wrong (`danger`) stays 8s, a toast with an action 6s, its time stopping under the pointer. When others wait, the one shown moves along faster.
- Under glass a toast is `glass-float`.
- It clears what stands at the foot of the page by itself: the bar of a phone, a `SaveBar`, a table's selection, a `PromptComposer`.
- A screen reader says each toast as it comes, in two live regions the provider holds from the start: politely, a `danger` at once (`role="alert"`). A test finds a toast in them: `within(screen.getByRole('status'))`.
- Those that wait show as edges behind the one read, two at most: one is shown, and read out, at a time.

## Import

```tsx
import { ToastProvider } from 'ioiti-ui'
```

## Props

### ToastProvider

| Prop | Type | Default | What it does |
|---|---|---|---|
| `wrapperClassName` | `string` |  | Classes of the toast's frame, to move it: above a bar fixed at the bottom of a page (`bottom-20`), for instance. |
| `children` | `ReactNode` | required |  |

## Examples

Each is a file, written as an application would write it.

- **Its tones** (`../examples/feedback/toast-provider/variants.tsx`): useToast() from inside the provider: one at a time, at the bottom centre, each for its whole time. What went wrong (danger) stays 8 s.
- **With an action** (`../examples/feedback/toast-provider/action.tsx`): One may lead on, by a link or a button (its action, which closes it): it stays 6 s, its time stopping under the pointer or while the keyboard is in it.
- **Several at once** (`../examples/feedback/toast-provider/queued.tsx`): Shown one after the other, never one over another: when others wait, the one shown moves along faster.
- **The provider** (`../examples/feedback/toast-provider/provider.tsx`): Once around the application; IoitiProvider and RouterRoot include it. wrapperClassName lifts its toasts above a bar fixed at the bottom.
