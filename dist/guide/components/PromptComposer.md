# PromptComposer

A request to an assistant: a field that grows with its text, sent with Enter, stopped while it is answered, with requests to start from and what it goes with above its field.

**You provide** `label` (shown unless `hideLabel`), `value` / `onChange`, or `defaultValue` (its own text, emptied once sent), `onSubmit`; `pending` with `onStop`; `disabled` with `disabledReason`; `placeholder`; `suggestions` (`[{ label, prompt }]`); `attachments` (`AttachmentChip`s) and `onFiles` for files dropped or pasted; `controls` (a model's menu, a meter) and `footer` under the field; `maxLength`, `minRows` (2), `maxRows` (10); `floating` at a page's foot.

```tsx
<PromptComposer label="Ask the assistant" value={value} onChange={setValue} onSubmit={send}
  pending={answering} onStop={stop} maxLength={2000} footer="about 2 cents a question"
  suggestions={[{ label: 'Summarise', prompt: 'Summarise October in three lines.' }]} />
```

- On a touch screen Enter breaks a line and the button sends. A suggestion fills the field, to be read before it is sent.
- The frame is `surface` with a `border` (`border-hover` with the focus), `radius-2xl`; the send button `primary`, the accent's fill where one is chosen.
- `floating` lifts it with `shadow-elevated` over what scrolls under it, with no band behind it; `glass-float` under glass.
- The toasts stand above it, wherever it is at the foot of the window: they never cover its Send button.
- Its field glides as lines are added, and back once it is sent; an attachment makes room as it comes, and Send and Stop take each other's place.

## Accessibility

Its field is named by `label` (out of sight with `hideLabel`, still said), and said invalid past `maxLength`; its suggestions and what it goes with are groups of buttons, named so ("Requests to start from", "Attached"). Send is a button, its reason in a `Hint` while it cannot send; Stop takes its place while the answer comes.

| Key | What it does |
|---|---|
| Enter | Sends the request |
| Shift+Enter | Breaks a line |
| ⌘V (Ctrl+V) | Pasted files are handed over (`onFiles`) |

## Import

```tsx
import { PromptComposer } from 'ioiti-ui'
```

## Props

### PromptComposer

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `string` |  | The text typed, held by the page (told of each change by `onChange`). |
| `defaultValue` | `string` | `''` | The text it starts with, the composer holding it then: emptied once it is sent. |
| `onChange` | `(value: string) => void` |  | Told of the text at each change, whoever holds it. |
| `onSubmit` | `(value: string) => void` | required | The text sent, without its spaces around. |
| `onStop` | `() => void` |  | While `pending`: the request under way stopped. Without it, nothing can be sent until it ends. |
| `pending` | `boolean` | `false` | A request sent and not answered yet: nothing more can be sent meanwhile; `onStop` stops it. |
| `disabled` | `boolean` | `false` |  |
| `disabledReason` | `ReactNode` |  | Why nothing can be sent: shown on the button's hint, on hover, focus and tap. |
| `label` | `string` | required | The field's name, said to screen readers, and shown unless `hideLabel`. |
| `hideLabel` | `boolean` | `false` |  |
| `placeholder` | `string` |  |  |
| `suggestions` | `PromptSuggestion[]` | `[]` | Requests to start from: a chip fills the field, which is then read and sent as typed. |
| `footer` | `ReactNode` |  | Under the field: what a request costs, the model it goes to. |
| `controls` | `ReactNode` |  | Under the field, before the footer: what the request goes with (a model's menu, a meter). Each is kept whole; where they do not all fit beside the send button (a phone), they wrap onto another line. |
| `maxLength` | `number` |  | The most characters it sends: its count under the field ("1,204 / 2,000", in the provider's locale), past it in the loss tone. |
| `minRows` | `number` | `2` |  |
| `maxRows` | `number` | `10` | Longer, the field scrolls. |
| `floating` | `boolean` | `false` | It floats over what scrolls under it, at a page's foot, with no band behind it: its frame lifted by a shadow, blurred glass under the glass material. |
| `attachments` | `ReactNode` |  | Above the field, inside its frame: what the request goes with (`AttachmentChip`s). Each wraps whole. |
| `onFiles` | `(files: File[]) => void` |  | Files dropped on its frame (shown while one is dragged over it) or pasted into its field (a screenshot): given here, what to do with them the application's. A paste of text stays a paste. Not while `disabled`. |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **With what it goes with** (`../examples/ai/prompt-composer/attachments.tsx`): It grows with its text, sends with Enter (Shift+Enter breaks a line, and so does Enter on a touch screen), is stopped while answered, and offers requests to start from. What it goes with is above its field: drop a file on it, or paste one.
- **Sending, or switched off** (`../examples/ai/prompt-composer/sending.tsx`): Busy with no way to stop, nothing can be sent until the answer comes; disabled, its button says why.
- **Floating** (`../examples/ai/prompt-composer/floating.tsx`): At the foot of what scrolls under it, with no band behind it: its frame lifted by a shadow.
