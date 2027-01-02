# RequestStatus

Follows something asked to its outcome (asked, sent, done, refused, or no news) in a card that watches and acts on nothing.

**You provide** `status` (`processing` · `verifying` · `success` · `failed` · `unknown`), `title` and `description` for each step in your words; `subject` (what it is about, in a pill); `figures` (`[{ label, value }]`, once known); `reference` (`{ label, value }`, copied on a click); `link` (`{ href, label }`, drawn by the application's link); `onDismiss` for a Close button.

```tsx
<RequestStatus status="success" title="Refunded" description="The customer gets 42.00 € back in two to three days."
  subject="Refund · order 2026-0042" figures={[{ label: 'Amount', value: '42.00 €' }]}
  reference={{ label: 'Refund', value: 'RF-88213' }} link={{ href: '/orders/2026-0042', label: 'See the order' }} />
```

- It has no Retry: what to do next is the page's. `unknown` says there was no answer, never that it failed.
- One card for the whole of the request, given its next `status`: its badge and its words fade from one step to the next in their place.
- The words are read out as they change (`role="status"`). The spinners stand still where motion is reduced.
- Sending turns in the text's colour (the accent's `brand` under an accent), waiting in sky, done in emerald, refused in rose. Under glass the card is `glass-card`.

## Import

```tsx
import { RequestStatus } from 'ioiti-ui'
```

## Props

### RequestStatus

| Prop | Type | Default | What it does |
|---|---|---|---|
| `status` | `processing` · `verifying` · `success` · `failed` · `unknown` | `'processing'` | Where the request stands. |
| `title` | `string` | required | The step's heading, in the caller's words (EasyUI's were a payment's). |
| `description` | `ReactNode` |  | What the step means, in the caller's words. |
| `subject` | `ReactNode` |  | What it is about, in the pill (EasyUI's amount). |
| `figures` | `RequestStatusFigure[]` | `[]` | The outcome's figures, once known (EasyUI's transaction details and receipt). |
| `reference` | `{ label: string; value: string }` |  | A reference to copy (an order, a request), with its name. |
| `link` | `{ href: string; label: string }` |  | Where it is read further. |
| `linkComponent` | `ElementType` |  | What draws the link; the application's (LinkProvider) by default. |
| `onDismiss` | `() => void` |  | The card is put away. It watched, and acted on nothing. |
| `className` | `string` |  | Custom class name |

## Examples

Each is a file, written as an application would write it.

- **Each stage** (`../examples/feedback/request-status/stages.tsx`): Follows something asked to its outcome: asked, sent, done, refused, or no news. It watches, and acts on nothing.
- **Put away** (`../examples/feedback/request-status/dismissible.tsx`): Given onDismiss, it has a Close: the card goes, what it watched goes on.
- **In a narrow column** (`../examples/feedback/request-status/narrow.tsx`): Only the words of the step: no figures before they are known. A long subject wraps in its pill.
