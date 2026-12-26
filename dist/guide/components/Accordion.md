# Accordion

Questions and their answers, opened one at a time or several: an answer eases open under its question, and the chevron turns.

**You provide** `items` (`[{ id, title, subtitle?, content }]`); `defaultValue` (the ids open at first), or `value` with `onChange` (the ids open, at each change), `allowMultiple` (several open at once; one at a time by default); `headingLevel` (`2`…`6`: each question in a heading of that level, for a page whose outline they belong to; none by default, drawn the same either way).

```tsx
<Accordion defaultValue={['returns']} items={[
  { id: 'returns', title: 'Can an order be returned?', content: 'Within 30 days, in its box.' },
  { id: 'invoice', title: 'Where is the invoice?', subtitle: "In every order's page", content: 'Under Documents, as a PDF.' },
]} />
```

- An answer unfolds in 320 ms and folds away in 150, what is below making room. Where motion is reduced, it only fades.
- One box, hairlines between its items, a `subtitle` in `muted-foreground`; `glass-card` under glass.
- A single "more" under a figure or a table is a `Disclosure` (the browser's `<details>`, which find in the page opens). Views of one thing, one shown at a time: `Tabs`.
- Formerly `SmoothAccordion`, removed in 1.0: `npx ioiti-ui-codemod` rewrites it.

## Accessibility

Each question is the browser's own button, in a heading with `headingLevel`, saying whether its answer is open (`aria-expanded`, and `aria-controls` its answer while it is); the answer is a region named by it. Tab goes from one question to the next, Enter or Space opens one and closes it.

## Import

```tsx
import { Accordion } from 'ioiti-ui'
```

## Props

### Accordion

| Prop | Type | Default | What it does |
|---|---|---|---|
| `items` | `AccordionItem[]` | required |  |
| `allowMultiple` | `boolean` | `false` |  |
| `value` | `string[]` |  | The ids of the items open, held by the page (told of each change by `onChange`). |
| `defaultValue` | `string[]` |  | The ids of the items open at first, the accordion holding them then; none by default. |
| `onChange` | `(value: string[]) => void` |  | Told of the ids of the items open, at each opening and closing. |
| `headingLevel` | `2` · `3` · `4` · `5` · `6` |  | Each question in a heading of this level, which a screen reader lists with the page's own (none by default); drawn as without it. |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **One at a time** (`../examples/layout/accordion/one-at-a-time.tsx`): Questions and their answers: opening one closes the other. A subtitle says more of a question.
- **Several open** (`../examples/layout/accordion/several.tsx`): allowMultiple: each opens and closes on its own, for answers compared side by side; defaultValue opens a few at first.
