# ComparisonTable

Several things side by side, row by row, with the differences alone on demand: plans, offers, configurations. Read by screen readers as a table.

**You provide** `plans` (`[{ id, name, tagline, price, billingPeriod?, badge?, featured?, ctaText?, onCtaClick?, href?, accent? }]`), `categories` (`[{ id, title, features: [{ id, name, description?, values, keys? }] }]`, `values` by plan id: text, `true`/`false`, or a node), `label`; `enableSearch` and `enableDiffFilter` (both on); `matrixTitle`, `countLabel`, `searchPlaceholder`, `diffLabel`, `emptyText` in the page's words.

```tsx
<ComparisonTable label="Plans compared" plans={PLANS} categories={[{ id: 'use', title: 'Use', features: [
  { id: 'users', name: 'Users', values: { solo: '1', team: '10', company: 'Unlimited' } },
  { id: 'sso', name: 'Single sign-on', values: { solo: false, team: false, company: true } },
] }]} />
```

- `true` is a check in green, `false` a dash. A value given as a node needs `keys` (its text) for "Differences only" to compare it.
- The `featured` plan is set apart by a stronger border, not a shadow (it does not float), its `badge` and button in ink, the accent's `brand` where one is chosen. A plan's button shows only with `ctaText` or `onCtaClick`.
- Below 640px one plan is shown at a time, chosen above the rows (the featured one first). A plain list of figures is a `Table`.
- Formerly `SmartComparison`, removed in 1.0: `npx ioiti-ui-codemod` rewrites it.

## Import

```tsx
import { ComparisonTable } from 'ioiti-ui'
```

## Props

### ComparisonTable

| Prop | Type | Default | What it does |
|---|---|---|---|
| `plans` | `ComparisonPlan[]` | required |  |
| `categories` | `ComparisonCategory[]` | required |  |
| `defaultPlanId` | `string` |  |  |
| `enableSearch` | `boolean` | `true` |  |
| `enableDiffFilter` | `boolean` | `true` |  |
| `className` | `string` |  |  |
| `label` | `string` |  | What the matrix is called, for screen readers; the provider's language's by default ("Feature and plan comparison"). |
| `matrixTitle` | `string` |  | The head of the matrix's own column; the provider's language's by default ("Feature matrix"). |
| `countLabel` | `(count: number) => string` |  | Its count of rows, under that head; the provider's language's by default ("12 specifications", "1 specification"). |
| `searchPlaceholder` | `string` |  | The search's placeholder and name; the provider's language's by default ("Filter capabilities…"). |
| `diffLabel` | `string` |  | The button that leaves out the rows alike; the provider's language's by default ("Differences only"). |
| `emptyText` | `string` |  | What the matrix says when nothing is left; the provider's language's by default ("No features match your current search or difference filters."). |
| `linkComponent` | `ElementType` |  | What draws a plan's link; the application's (LinkProvider) by default. |

And what a `<div>` takes.

## Examples

Each is a file, written as an application would write it.

- **Plans compared** (`../examples/tables/comparison-table/plans.tsx`): Plans side by side, row by row, in categories: a search over the rows and “Differences only”. The featured plan is set apart; below 640 px one plan is shown at a time.
- **In the page’s words** (`../examples/tables/comparison-table/offers.tsx`): Any things to compare (carriers here): a value as a node with its text in keys, a colour before each name, and every word of the matrix the page’s.
