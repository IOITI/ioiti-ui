# Alert

A message in the page, by tone; danger and warning are read out at once.

**You provide** `tone` (a `StatusTone`: `neutral` · `info` · `success` · `warning` · `danger`), `AlertTitle` and `AlertDescription` as children; `action` (a small outline button); `dismissible`.

```tsx
<Alert tone="warning" action={<Button size="sm" variant="outline">Review</Button>}>
  <AlertTitle>Three orders wait for a review</AlertTitle>
  <AlertDescription>They are held until someone looks at them.</AlertDescription>
</Alert>
```

- The title says what happened; the description why, or what happens next. A failed load says so above what is still on screen (`QueryState`).
- Draw it under a condition of your own (`{closed && <Alert>…</Alert>}`), nothing around it: the page makes room for it as it comes, and closes up as it goes. One that comes with its page, its panel or its answer is simply there.
- For what an action just did, a toast; for what went wrong with it, `ErrorText` under its button.

## Import

```tsx
import { Alert, AlertTitle, AlertDescription } from 'ioiti-ui'
```

## Props

### Alert

| Prop | Type | Default | What it does |
|---|---|---|---|
| `tone` | `neutral` · `info` · `success` · `warning` · `danger` | `"neutral"` |  |
| `icon` | `ReactNode \| false` |  | Custom icon, or `false` for none. |
| `dismissible` | `boolean` |  |  |
| `onDismiss` | `() => void` |  | Fires after the collapse animation finishes. |
| `action` | `ReactNode` |  | Right-side slot, e.g. a button. |

And what a `<div>` takes.

### AlertTitle

It takes what a `<p>` takes.

### AlertDescription

It takes what a `<div>` takes.

## Examples

Each is a file, written as an application would write it.

- **Its tones** (`../examples/feedback/alert/tones.tsx`): Neutral for what is only said, info for what helps, success for what went well; warning and danger, read out at once, for what needs looking at.
- **With an action** (`../examples/feedback/alert/action.tsx`): One small outline button at its end, for what the message asks: a review, another try.
- **Dismissible** (`../examples/feedback/alert/dismissible.tsx`): A message the reader may put away once read: it folds up, then onDismiss comes. What still matters is not dismissible.
- **Under a condition** (`../examples/feedback/alert/under-a-condition.tsx`): Drawn where there is something to say, nothing around it: the page makes room as it comes, and takes it back as it goes. One that comes with its page is simply there.
- **In a panel** (`../examples/feedback/alert/in-a-panel.tsx`): Where what it is about would be: a feature switched off says so in its place. Its own icon, or none; a narrow column keeps it readable.
