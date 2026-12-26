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
