# Stepper

A task in steps, with `StepPanels` showing the current one; a step done can be gone back to. Or what there is to see to before an end, each step told where it stands, opening on what it holds.

**You provide** `steps` (`[{ title, description, state, action, content }]`), `current` (`-1` for none), `onStepChange`, `navigable`; `StepPanels` with one child per step and the same `current`.

```tsx
<Stepper steps={STEPS} current={step} onStepChange={setStep} />
<StepPanels current={step}>{STEPS.map((s) => <StepForm key={s.title} step={s} />)}</StepPanels>

<Stepper orientation="vertical" navigable="all" current={open} onStepChange={setOpen} steps={[
  { title: 'Check the prices', state: 'warning', description: '2 have none', action: <Button size="sm">Set them</Button>, content: <Prices /> },
  { title: 'Publish', state: 'current', action: <Button size="sm">Publish</Button>, content: <Summary /> },
]} />
```

- A panel comes from its step's side as the one before fades, in use at once, and the box glides to its height.
- Back and Next are buttons under the panels; the last step reviews before anything is sent.
- `state` where the steps do not simply follow one another: `complete`, `current`, `upcoming`, `running`, `warning` (something to look at), `failed`, `outdated` (done, no longer true), `skipped`. Its `description` says why, in words.
- `action` is the one thing to do about a step, in sight whether it is open or not; `content` is what it holds, under it while it is the `current` one. Both are for `vertical`.
- `navigable="all"` lets any step be chosen, for steps that can be left out; those done alone, by default.
- Without `onStepChange`, it is read: where an order or a request is in its life.

## Accessibility

An ordered list; the current step is `aria-current="step"`, and how a step went is said after its title, not by its icon alone. A step that can be chosen is a button, which says whether it is open (`aria-expanded`, and `aria-controls` what it holds while it is) where it has a `content`.

## Import

```tsx
import { Stepper, StepPanels } from 'ioiti-ui'
```

## Props

### Stepper

| Prop | Type | Default | What it does |
|---|---|---|---|
| `steps` | `Step[]` | required | The steps, in order. |
| `current` | `number` | required | Zero-based index of the active step; ioiti-ui: `-1` for none. |
| `onStepChange` | `(index: number) => void` |  | Told of the step chosen: a step done, to go back to it. ioiti-ui: `-1` as the open one, which has `content`, is folded. |
| `orientation` | `horizontal` · `vertical` | `"horizontal"` | Across the page (the default), or down it, for steps that say more. |
| `navigable` | `complete` · `all` | `"complete"` | Which steps can be chosen: those done (`complete`), or every one of them (`all`), in any order. Where steps have an `action` or a `content`, only those with a `content`. |
| `className` | `string` |  | Classes of the list. |

### StepPanels

| Prop | Type | Default | What it does |
|---|---|---|---|
| `current` | `number` | required |  |
| `children` | `ReactNode` | required | One child per step, in order. |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **A task in steps** (`../examples/navigation/stepper/horizontal.tsx`): The steps above, the current one’s panel under them, Back and Next under the panel. A step done can be gone back to: its number is a button.
- **Vertical** (`../examples/navigation/stepper/vertical.tsx`): orientation="vertical" beside the panel, for steps whose descriptions say more, or a narrow column. The line fills down to the step under way.
- **The last step reviews** (`../examples/navigation/stepper/review.tsx`): What will be sent, read once more before anything is: each step’s answers, a step back to change one, then the one primary action.
- **Steps told where they stand** (`../examples/navigation/stepper/checks.tsx`): state says how each one went, whatever its place: done, to look at, out of date, skipped, under way, failed. Its title opens what it holds (content), its button (action) stays in sight, and navigable="all" lets the reader go to any of them.
