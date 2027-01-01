# Skeleton

The shape of what is coming, as high as it will be, so nothing jumps when it arrives: `Skeleton`, `SkeletonText`, `SkeletonAvatar`, and `SkeletonReveal` to fade the content in.

**You provide** a `className` with the size and radius of what is coming (`h-[7.5rem] rounded-2xl` for a tile); `lines` for text; `size` for an avatar.

```tsx
<SkeletonReveal loading={isPending} skeleton={<SkeletonText lines={2} />}>…</SkeletonReveal>
```

- A page's loading state is `QueryState` with a skeleton of its blocks; never a spinner over a whole page.

## Import

```tsx
import { Skeleton, SkeletonText, SkeletonAvatar, SkeletonReveal } from 'ioiti-ui'
```

## Props

### Skeleton

It takes what a `<div>` takes.

### SkeletonText

| Prop | Type | Default | What it does |
|---|---|---|---|
| `lines` | `number` | `3` |  |
| `className` | `string` |  |  |

### SkeletonAvatar

| Prop | Type | Default | What it does |
|---|---|---|---|
| `size` | `number` | `40` |  |
| `className` | `string` |  |  |

### SkeletonReveal

| Prop | Type | Default | What it does |
|---|---|---|---|
| `loading` | `boolean` | required |  |
| `skeleton` | `ReactNode` | required |  |
| `children` | `ReactNode` | required |  |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Its shapes** (`../examples/states/skeleton/shapes.tsx`): A block sized by its class, lines of text, a round avatar: the shape of what is coming, as high as it will be.
- **Revealing what loaded** (`../examples/states/skeleton/loaded.tsx`): SkeletonReveal swaps the skeleton for the content, which fades in: nothing jumps when it arrives.
- **A list as it loads** (`../examples/states/skeleton/list.tsx`): As many rows as will come, each as high as a row.
