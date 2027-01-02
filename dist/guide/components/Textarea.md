# Textarea

A field that takes several lines of text: a note, a message, a driver's instructions.

**You provide** what a `<textarea>` takes (`rows`, `value` / `defaultValue`, `onChange`, `placeholder`, `disabled`, `readOnly`, `maxLength`); `error` for its border in the negative colour.

```tsx
<Field label="Note">
  <Textarea rows={3} placeholder="What the warehouse should know" />
</Field>
```

- 90px high at least, or as tall as its `rows`; the reader may stretch it downwards.
- Its text, its border and its focus are the `Input`'s, under its label in a `Field`, which says what is wrong.
- A limit of length is said under it (what is left, or by how much it is over) rather than cutting what is typed.

## Import

```tsx
import { Textarea } from 'ioiti-ui'
```

## Props

### Textarea

| Prop | Type | Default | What it does |
|---|---|---|---|
| `error` | `string \| boolean` |  |  |

And what a `<textarea>` takes.

## Examples

Each is a file, written as an application would write it.

- **A note** (`../examples/forms/textarea/note.tsx`): Several lines of text: its placeholder says what is wanted; rows sets its height, which the reader may stretch.
- **Its length beside it** (`../examples/forms/textarea/counted.tsx`): Its value held by the page, which counts it: past the limit, the field says by how much, and nothing is cut.
- **Disabled and wrong** (`../examples/forms/textarea/states.tsx`): Disabled, its text stays readable; wrong, its border is in the negative colour and its Field says what is missing.
