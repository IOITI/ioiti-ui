# StatusBadge

The state of something running, as a health check reports it: always a word beside its colour.

**You provide** `status` (`ok` · `warning` · `down` · `unknown` · `disabled`); `label` to say it in other words.

```tsx
<StatusBadge status={service.health} />
```

- The words are Up, Degraded, Down, Unknown, Disabled, in IoitiProvider's language (`useMessages().status`; English's outside React, `en.status` of `ioiti-ui/locales/en`). A live state has its dot; disabled has none.
- It fades from one state to the next in its place, as `Badge` does.

## Import

```tsx
import { StatusBadge } from 'ioiti-ui'
```

## Props

### StatusBadge

| Prop | Type | Default | What it does |
|---|---|---|---|
| `status` | `ok` · `warning` · `down` · `unknown` · `disabled` | required | The state it shows, in its tone and with its word. |
| `label` | `string` |  | Another word for it than the provider's language's. |

## Examples

Each is a file, written as an application would write it.

- **Every status** (`../examples/feedback/status-badge/statuses.tsx`): Up, Degraded, Down, Unknown, Disabled: always a word beside the colour; what is disabled has no dot.
- **A list of services** (`../examples/feedback/status-badge/services.tsx`): Each service with its state, said in other words where the page has better ones (label).
