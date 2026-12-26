# Stepper

A task in steps, with `StepPanels` showing the current one; a step done can be gone back to.

**You provide** `steps` (`[{ title, description }]`), `current`, `onStepChange`; `StepPanels` with one child per step and the same `current`.

```tsx
<Stepper steps={STEPS} current={step} onStepChange={setStep} />
<StepPanels current={step}>{STEPS.map((s) => <StepForm key={s.title} step={s} />)}</StepPanels>
```

- A panel comes from its step's side as the one before fades, in use at once, and the box glides to its height.
- Back and Next are buttons under the panels; the last step reviews before anything is sent.

## Import

```tsx
import { Stepper, StepPanels } from 'ioiti-ui'
```

## Props

### Stepper

| Prop | Type | Default | What it does |
|---|---|---|---|
| `steps` | `Step[]` | required |  |
| `current` | `number` | required | Zero-based index of the active step. |
| `onStepChange` | `(index: number) => void` |  | Makes completed steps clickable (jump back). |
| `orientation` | `horizontal` · `vertical` | `"horizontal"` |  |
| `className` | `string` |  |  |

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
