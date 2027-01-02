import { Button, IconButton, Kbd } from 'ioiti-ui'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'

const ORDERS = ['4021, two lamps', '4022, a desk', '4023, six chairs', '4024, a shelf']

export default function ButtonOwnKey() {
  const [at, setAt] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const answer = (words: string) => setAnswers({ ...answers, [at]: words })
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm" aria-live="polite">
        Order {ORDERS[at]}: <span className="font-medium">{answers[at] ?? 'to be read'}</span>
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <IconButton shortcut="left" label="Order before" icon={<ChevronLeft />} disabled={at === 0} onClick={() => setAt(at - 1)} />
        <IconButton shortcut="right" label="Next order" icon={<ChevronRight />} disabled={at === ORDERS.length - 1} onClick={() => setAt(at + 1)} />
        <Button shortcut="a" onClick={() => answer('approved')}>
          Approve
        </Button>
        <Button shortcut="h" variant="outline" onClick={() => answer('held back')}>
          Hold back
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Hold <Kbd keys="alt" /> to see their keys.
      </p>
    </div>
  )
}
