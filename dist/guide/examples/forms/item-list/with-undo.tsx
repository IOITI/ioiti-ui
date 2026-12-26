import { Button, ItemList, useRemoval } from 'ioiti-ui'
import { useState } from 'react'

const RULES = [
  { id: 'late', name: 'Late', says: 'An order waits for more than two days' },
  { id: 'stock', name: 'Low stock', says: 'Fewer than five of an item are left' },
  { id: 'refund', name: 'Refund', says: 'A refund is over €200' },
]

export default function ItemListWithUndo() {
  const [rules, setRules] = useState(RULES)
  const removal = useRemoval<(typeof RULES)[number]>({
    title: (rule) => `Rule “${rule.name}” removed`,
    onRemove: (rule) => setRules((now) => now.filter((each) => each.id !== rule.id)),
  })
  return (
    <ItemList aria-label="Rules" removal={removal} className="max-w-lg space-y-2">
      {removal.kept(rules).map((rule) => (
        <li key={rule.id} className="flex items-center justify-between gap-4 rounded-lg border border-border px-3 py-2 text-sm">
          <span>
            <span className="font-medium">{rule.name}</span>
            <span className="block text-muted-foreground">{rule.says}</span>
          </span>
          <Button size="sm" variant="ghost" aria-label={`Remove the rule ${rule.name}`} onClick={() => removal.remove(rule)}>
            Remove
          </Button>
        </li>
      ))}
    </ItemList>
  )
}
