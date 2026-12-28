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
