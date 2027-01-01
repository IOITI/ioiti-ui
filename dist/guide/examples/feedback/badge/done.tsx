import { Badge, Button } from 'ioiti-ui'
import type { BadgeTone } from 'ioiti-ui'
import { useState } from 'react'

const STEPS: { label: string; tone: BadgeTone }[] = [
  { label: 'Placed', tone: 'neutral' },
  { label: 'Being packed', tone: 'info' },
  { label: 'On its way', tone: 'info' },
  { label: 'Delivered', tone: 'success' },
]

export default function BadgeDone() {
  const [step, setStep] = useState(2)
  const { label, tone } = STEPS[step]
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="font-mono text-sm text-muted-foreground">2026-0042</span>
      {/* Its check, once nothing is left to do. */}
      <Badge tone={tone} dot done={step === STEPS.length - 1}>
        {label}
      </Badge>
      <Button size="sm" variant="outline" onClick={() => setStep((step + 1) % STEPS.length)}>
        Next step
      </Button>
    </div>
  )
}
