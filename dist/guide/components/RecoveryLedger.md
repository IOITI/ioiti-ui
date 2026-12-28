# RecoveryLedger

Versions of something, newest first: the current one marked, an earlier one opened on what restoring it would change. The page asks before restoring.

**You provide** `entries` (`[{ id, action, description, timestamp?, author?, reference?, details?, restorable? }]`, `details.content` being what restoring would change), `currentEntryId`, `title`; `onRestore` (the restore button shows only with it); `restoreLabel`, `currentLabel`, `countLabel` in the page's words; `variant` (`timeline` · `compact`); `expandedId` with `onExpandedChange`.

```tsx
<RecoveryLedger title="Versions of the price list" currentEntryId="v3" currentLabel="Current"
  restoreLabel="Restore" onRestore={(id) => askBeforeRestoring(id)} entries={versions} />
```

- The ledger restores nothing itself: `onRestore` opens the page's confirmation (a `Dialog`), which restores.
- The current entry is marked in green; an entry with `details` opens under its card. An entry with `restorable: false` has no restore button.
- Give the words where the catalogue's do not fit: they are "Recovery ledger", "Revert", "Current head" and "N snapshots" by default ("1 snapshot"), in the language of IoitiProvider, in sentence case.
- Restored, the mark of the entry in use goes to it.

## Import

```tsx
import { RecoveryLedger } from 'ioiti-ui'
```

## Props

### RecoveryLedger

| Prop | Type | Default | What it does |
|---|---|---|---|
| `entries` | `LedgerEntry[]` | required | Array of chronological version history or state recovery entries. |
| `currentEntryId` | `string` |  | Currently active / restored state entry ID. |
| `onRestore` | `(id: string) => Promise<void> \| void` |  | Revert / restore callback. ioiti-ui: the caller opens its confirmation there; the ledger restores nothing itself. |
| `onSelect` | `(id: string) => void` |  | Entry selection handler. |
| `expandedId` | `string \| null` |  | The entry opened, when the caller holds it (null: none). |
| `onExpandedChange` | `(id: string \| null) => void` |  | Called with the entry opened, or null once it is closed. |
| `title` | `string` |  | The header's title; the provider's language's by default ("Recovery ledger"). |
| `countLabel` | `string` |  | Beside the title; how many entries there are by default ("12 snapshots", counted in the provider's language). |
| `restoreLabel` | `string` |  | The text of the restore button; the provider's language's by default ("Revert"). |
| `currentLabel` | `string` |  | The badge of the current entry; the provider's language's by default ("Current head"). |
| `variant` | `timeline` · `compact` | `'timeline'` | Visual presentation mode. Default is 'timeline'. |
| `className` | `string` |  | Custom CSS class names. |

## Examples

Each is a file, written as an application would write it.

- **Versions to restore** (`../examples/tables/recovery-ledger/timeline.tsx`): Newest first, the current one marked; an earlier one opens on what restoring it would change. Restore asks first: the ledger restores nothing itself.
- **Compact** (`../examples/tables/recovery-ledger/compact.tsx`): variant="compact", without the line, for a side panel; the entry opened held by the page (expandedId).
