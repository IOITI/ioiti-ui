import { Button, Views } from 'ioiti-ui'
import { useState } from 'react'

const STEPS = ['basket', 'address', 'payment'] as const
const SAYS = {
  basket: ['Your basket', 'An oak table and two chairs, €639.00 with their delivery.'],
  address: ['Where it goes', '12 rue des Lilas, Lyon. A van brings it between 9:00 and noon, and two people carry it up.'],
  payment: ['How you pay', 'By card, once it has left the shop.'],
}

export default function ViewsSteps() {
  const [at, setAt] = useState(0)
  const step = STEPS[at]
  return (
    <div className="max-w-md space-y-4">
      <Views value={step} order={STEPS}>
        <h3 className="text-base font-semibold">{SAYS[step][0]}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{SAYS[step][1]}</p>
      </Views>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" disabled={at === 0} onClick={() => setAt(at - 1)}>
          Back
        </Button>
        <Button size="sm" disabled={at === STEPS.length - 1} onClick={() => setAt(at + 1)}>
          Go on
        </Button>
      </div>
    </div>
  )
}
