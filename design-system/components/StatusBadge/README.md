# StatusBadge

The state of something running, as a health check reports it: always a word beside its colour.

**You provide** `status` (`ok` · `warning` · `down` · `unknown` · `disabled`); `label` to say it in other words.

```tsx
<StatusBadge status={service.health} />
```

- The words are Up, Degraded, Down, Unknown, Disabled, in IoitiProvider's language (`useMessages().status`; English's outside React, `en.status` of `ioiti-ui/locales/en`). A live state has its dot; disabled has none.
- It fades from one state to the next in its place, as `Badge` does.
