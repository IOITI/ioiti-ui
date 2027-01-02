# ContextMeter

How full a model's context window is, and with what: its parts in one meter and listed under it, the part read in its headline.

**You provide** `total` (what the window can hold, in its unit: tokens), `used` (what it holds; the parts' sum by default), `parts` (`[{ key?, label, value }]`, in the order listed: largest first reads best), `model` (named beside it), `label` ("Context window" by default), `thresholds` (`{ warning: 0.75, danger: 0.9 }` by default), `action` (what the page does about it, beside the headline: a button that compacts), `formatValue` (compact in the locale by default: "85.2k"), and `children`, the application's own words under its parts.

```tsx
<ContextMeter total={200_000} model="Model 2"
  parts={[{ label: 'Conversation', value: 49_200 }, { label: 'Tools', value: 24_000 }, { label: 'System prompt', value: 12_000 }]}
  action={<Button size="sm" variant="secondary" onClick={compact}>Compact</Button>} />
```

- The headline says what is used of the whole, its share and the room left. Past a threshold its share is in the tone (`warning`, then `negative`) with a word beside it (Filling up, Nearly full, Full): never the colour alone.
- The first four parts take the compare colours (`chart-compare-1…4`) in their order, those after them the grey (`chart-muted`), as a donut's segments do. What the parts leave of `used` is a part of its own, "Other".
- A part is read in the headline under the pointer (its row or its segment), reached by the arrows, or pressed (kept there once the focus is gone): its name beside its figure, then its share of the window and of what is used; the other segments fade. The focus arriving on the parts reads none: a popover gives it to the first as it opens, and the whole stays in sight. The digits that changed move to a new value, and the segments slide; at once where motion is reduced.
- Its height never changes as parts are read. A long name takes the lines it needs in its row, and is cut in the headline: keep names to a few words.
- It has no frame of its own: a `Section` holds it on a page, a `Popover` from a composer's `controls` beside the request, opened by a ghost button named by its figures ("85.2k · 43%").
- One ratio against a limit, with no parts to read, is a `Meter`.

## Accessibility

Its meter is named by its label and its model, and says each part with its share ("43%: Conversation 25%, Tools 12% and System prompt 6.0%"). Its parts are a toolbar named "What the window holds", one stop of the keyboard: each row a toggle button named by what it shows (its label, its figure, its share), pressed while it is kept in the headline. The headline follows the row the arrows reach; nothing is announced, since the row's name says it.

| Key | What it does |
|---|---|
| Tab | Reaches the parts: the row last focused, else the one pressed, else the first |
| ↓ / ↑ | Goes to the next part, or the one before, and reads it in the headline |
| Home / End | Goes to the first part, or the last, and reads it |
| Enter / Space | Keeps the part in the headline, or lets it go |
| Escape | Lets the part pressed go; with none, leaves it to what holds the meter (a popover closes) |

## Import

```tsx
import { ContextMeter } from 'ioiti-ui'
```

## Props

### ContextMeter

| Prop | Type | Default | What it does |
|---|---|---|---|
| `total` | `number` | required | What the window can hold, in its unit (tokens). |
| `used` | `number` |  | What it holds now, in the same unit: the parts' sum where it is not given; what the parts leave is a part of its own. |
| `parts` | `ContextPart[]` | `[]` | What it holds, part by part, in the order listed: the first four in the compare colours, those after them in grey. Largest first reads best. |
| `model` | `string` |  | The model whose window it is, beside its name. |
| `label` | `string` |  | Its name: "Context window" by default, in the provider's language. |
| `thresholds` | `ContextThresholds` |  | The shares from which it warns: 0.75 and 0.9 by default. |
| `action` | `ReactNode` |  | What the page does about it, beside the headline (a button that compacts the conversation). |
| `formatValue` | `(value: number) => string` |  | How a figure is written: compact, in the locale, by default ("85.2k"). |
| `children` | `ReactNode` |  | The application's own words about the window, under its parts. |
| `className` | `string` |  | The classes of its outermost element. |

## Examples

Each is a file, written as an application would write it.

- **A conversation’s window** (`../examples/ai/context-meter/conversation.tsx`): Its parts largest first, the first four in the compare colours and the rest in grey. Read one in the headline under the pointer, by the arrows, or pressed to keep it there; each turn moves the figures to their new values.
- **From a composer’s controls** (`../examples/ai/context-meter/in-a-composer.tsx`): A ghost button with its figures beside the request opens it in a popover, with the application’s words under it. Escape lets a part pressed go, then closes the popover.
- **Nearly full, with what to do** (`../examples/ai/context-meter/nearly-full.tsx`): Past its thresholds (75% and 90% by default) its share is in the tone, a word beside it; the page puts what it can do beside the headline.
- **What is used, alone** (`../examples/ai/context-meter/used-alone.tsx`): With no parts to tell apart, its meter is filled in the tone. Full, it says so, and no room is left to say.
