# AttachmentChip

Something attached to a request or a message: a file, a record. Its label is cut where room ends; it may lead somewhere, be taken away, be made ready, or say why it could not be taken.

**You provide** `label` (a file's name, a record's title), `detail` (its size, "Uploading…", why it failed); `icon` (a lucide icon; a paperclip by default) or `thumbnail` (an image's address); `href` (its label becomes the application's link; `linkComponent="a"` for a file the browser opens); `onRemove`; `pending` while it is made ready; `tone="danger"` when it could not be taken.

```tsx
<AttachmentChip label="October.csv" detail="12 kB" icon={<FileText />} onRemove={() => remove(file)} />
<AttachmentChip label="statement.pdf" detail="Larger than 5 MB" tone="danger" onRemove={() => remove(file)} />
```

- Drawn on `surface-raised` with a `border`, `radius-lg`; `danger` in `negative`, its detail saying why.
- Its remove button is named "Remove <label>". Pending, a spinner takes the icon's place and a screen reader hears it.
- Put chips in `PromptComposer`'s `attachments`, or in a row of their own that wraps.

## Import

```tsx
import { AttachmentChip } from 'ioiti-ui'
```

## Props

### AttachmentChip

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` | required | What it is: a file's name, a record's title. |
| `detail` | `ReactNode` |  | Beside it: its size, "Uploading…", why it could not be taken. |
| `icon` | `ReactNode` |  | What kind of thing it is, unless a thumbnail shows it; a paperclip by default. |
| `thumbnail` | `string` |  | An image's address, shown small in place of the icon. |
| `href` | `string` |  | Where it leads: its label is then a link. |
| `linkComponent` | `ElementType` |  | What draws that link: the application's (LinkProvider) by default; `'a'` for a file the browser opens itself. |
| `onRemove` | `() => void` |  | It can be taken away: a button named "Remove <label>" (in the provider's language). |
| `tone` | `neutral` · `danger` | `'neutral'` | `danger`: it could not be taken, `detail` says why. |
| `pending` | `boolean` | `false` | While it is made ready (an upload): a spinner in place of its icon, said to screen readers. |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Its states** (`../examples/ai/attachment-chip/states.tsx`): Something attached to a request or a message: it may be taken away, lead somewhere, be made ready, or say why it could not be taken.
- **Made ready, then taken** (`../examples/ai/attachment-chip/uploading.tsx`): Busy while it uploads, a spinner in place of its icon and said to screen readers; ready, its size.
- **Long names, narrow** (`../examples/ai/attachment-chip/narrow.tsx`): Its label is cut where room ends; its detail and its remove button stay whole.
