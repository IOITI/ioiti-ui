# InlineEdit

A value edited where it is shown, a name or a title: it reads as text, a click or Enter turns it into a field, Enter saves and Escape gives up.

**You provide** `value`, `onSave` (may return a Promise: nothing or `true` for done, `false` to stay in the field, words for what went wrong), `label` (what the value is, for a screen reader; a `Field` or a `FormItem` around it says it without); `variant` (`text` by default · `title`), `as` (`h1` · `h2` · `h3` · `h4` · `p` · `span`), `validate` (words for what is wrong, before saving), `placeholder`, `readOnly`. In a form: `name`, the value saved (not one being typed). `id`, `ref` (its button, then its field), `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-invalid`, as a native control takes them.

```tsx
<InlineEdit label="Name of the project" variant="title" value={name}
  validate={(value) => (value.trim() ? undefined : 'A project needs a name.')}
  onSave={rename} />
```

- A save that takes its time shows a spinner; one refused shows why under the field, in `negative`, and keeps the field.
- `title` is `text-lg` semibold (an `h2` unless `as` says otherwise), `text` is `text-sm`. A pencil shows under the pointer and with the focus.
- For a form of several fields saved together, use fields and a `SaveBar`, not a row of inline edits.
- Reading and editing glide from one height to the other, an error unfolds under the field, and a check is drawn in the pencil's place once saved.

## Accessibility

Read, it is a button named by its value and what a press does ("Acme, edit the name of the project"); edited, a field named by its label, with Save and Cancel after it. What is refused is said at once, and read with the field after.

| Key | What it does |
|---|---|
| Enter, Space | On the value: turns it into a field, its text selected |
| Enter | In the field: saves; once saved, the focus back on the value |
| Escape | In the field: gives up, the focus back on the value |
| Tab | From the field to Save, then Cancel |

## Import

```tsx
import { InlineEdit } from 'ioiti-ui'
```

## Props

### InlineEdit

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `string` | required |  |
| `onSave` | `(value: string) => Saved \| Promise<Saved>` | required | Saves the new value; may take its time (a Promise). |
| `label` | `string` |  | What the value is, for a screen reader: "Name of the run". In a Field, its label's words without it. |
| `placeholder` | `string` |  | What an empty value says; the provider's language's by default ("Add a value"). |
| `variant` | `text` · `title` | `'text'` | `text` in a sentence's size; `title` a heading's (`as` says which). |
| `as` | `h1` · `h2` · `h3` · `h4` · `p` · `span` | `variant === 'title' ? 'h2' : 'span'` |  |
| `validate` | `(value: string) => string \| undefined` |  | What is wrong with a value, before it is saved. |
| `readOnly` | `boolean` | `false` |  |
| `className` | `string` |  |  |
| `id` | `string` |  | The id of its control: the button that shows the value, then its field; in a FormItem, the item's. |
| `name` | `string` |  | The name its value is sent under with a form (a hidden input): the value saved, not one being typed. |
| `aria-label` | `string` |  | What the value is, as `label`. |
| `aria-labelledby` | `string` |  | The id of what says what the value is: a heading, a label elsewhere. A Field's label does without it. |
| `aria-describedby` | `string` |  | Read out with it: what a Field around it says under it (its description, its error). |
| `aria-invalid` | `boolean \| 'true' \| 'false'` |  | Marked invalid, as a Field with an error marks it. |
| `ref` | `Ref<HTMLElement>` |  | Its control: the button that shows the value, then its field while it is edited. |

## Examples

Each is a file, written as an application would write it.

- **Saved, or refused** (`../examples/forms/inline-edit/saving.tsx`): A click or Enter turns it into a field, Enter saves and Escape gives up. A save that takes its time shows it; one refused says why and keeps the field (try “archive”).
- **In a record’s details** (`../examples/forms/inline-edit/details.tsx`): Values edited where they are listed; one that cannot be changed reads as text (readOnly), an empty one shows its placeholder.
