import { AnimatedNumber, Button } from 'ioiti-ui'
import { useState } from 'react'

// A balance on either side of a thousand.
const BALANCES = [999.9, 1000.3, 1012.45, 996.2]

export default function AnimatedNumberADigitMore() {
  const [at, setAt] = useState(0)
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <p className="flex items-baseline gap-2">
        <AnimatedNumber value={BALANCES[at]} decimals={2} className="text-3xl font-semibold" />
        <span className="text-sm text-muted-foreground">euros left</span>
      </p>
      <Button size="sm" variant="outline" onClick={() => setAt((at + 1) % BALANCES.length)}>
        Another balance
      </Button>
    </div>
  )
}
