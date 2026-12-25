# Loader

A wait without a known end, named for screen readers: an arc, dots, a line or rings.

**You provide** `label` (what is awaited, read out); `variant` (`arc` · `dots` · `line` · `rings`, `arc` by default); `size` (px, `32` by default); `color` (the text's colour by default); `reduceMotion` to make it only fade.

```tsx
<Loader label="Loading the orders" />
<Loader variant="dots" size={24} label="Sending" />
```

- A page or a block that loads is a `QueryState` with a `Skeleton` of what is coming, never a loader over it. Work of a known length is a `ProgressBar`.
- It is drawn near-black (near-white in dark), the accent's `brand` under an accent; `color` gives it another.
- `delay` (ms) draws nothing before it: `300` while a page's code arrives (a route's `hydrateFallbackElement`), where a wait shorter than that would flash a spinner.

## Import

```tsx
import { Loader } from 'ioiti-ui'
```

## Props

### Loader

| Prop | Type | Default | What it does |
|---|---|---|---|
| `size` | `number` | `32` | Size of the loader in pixels. Default is 32. |
| `variant` | `arc` · `dots` · `line` · `rings` | `'arc'` | Visual animation style variant. Default is 'arc'. |
| `label` | `string` |  | Optional accessible text label. ioiti-ui: the provider's language's by default ("Loading…"). |
| `reduceMotion` | `boolean` | `false` | Force reduced motion if true. |
| `color` | `string` | `'currentColor'` | Custom stroke / fill color. Default inherits or neutral. |
| `delay` | `number` | `0` | Drawn only once this many milliseconds have passed (`300`, as a page's code or data loads): a wait shorter than that shows nothing, where a spinner would flash. At once by default. |

And what a `<div>` takes.

## Examples

Each is a file, written as an application would write it.

- **Variants** (`../examples/states/loader/variants.tsx`): A wait without a known end, named for screen readers: an arc, dots, a line or rings.
- **Sizes** (`../examples/states/loader/sizes.tsx`): In pixels: 16 on a line of text, 24 in a card, 32 (the default) on its own.
- **Colours, and still** (`../examples/states/loader/colours.tsx`): A token for another colour, which has its value in both themes; reduceMotion makes it only fade.
- **Beside what it waits for** (`../examples/states/loader/in-context.tsx`): Small, before the words that say what is awaited. A block that loads is a skeleton, not a loader over it.
