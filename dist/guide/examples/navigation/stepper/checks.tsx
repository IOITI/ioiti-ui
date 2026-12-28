import { Button, Stepper, useToast } from 'ioiti-ui'
import type { Step } from 'ioiti-ui'
import { useState } from 'react'

export default function StepperChecks() {
  const toast = useToast()
  const [open, setOpen] = useState(1)
  const [reading, setReading] = useState(false)
  const read = () => {
    setReading(true)
    window.setTimeout(() => setReading(false), 1500)
  }
  const steps: Step[] = [
    {
      title: 'The catalogue is up to date',
      state: 'complete',
      description: 'Read an hour ago',
      content: <p className="text-sm">1,284 products in 36 categories, as the shop has them.</p>,
    },
    {
      title: 'Check the prices',
      state: 'warning',
      description: '2 products have no price',
      action: (
        <Button size="sm" variant="outline" onClick={() => toast({ title: 'The two products, on the page that lists them' })}>
          Set them
        </Button>
      ),
      content: (
        <ul className="list-disc space-y-1 pl-4 text-sm">
          <li>Stapler, half strip</li>
          <li>Box of 50 pens, blue</li>
        </ul>
      ),
    },
    {
      title: 'Read the descriptions again',
      state: reading ? 'running' : 'outdated',
      description: reading ? 'Reading 1,284 descriptions' : 'Read before the last import',
      action: (
        <Button size="sm" variant="outline" pending={reading} loadingText="Reading" onClick={read}>
          Read again
        </Button>
      ),
    },
    {
      title: 'Translate the names',
      state: 'skipped',
      description: 'The shop sells in one language',
    },
    {
      title: 'Publish',
      state: 'current',
      description: 'You can publish without the steps above',
      action: (
        <Button size="sm" onClick={() => toast({ title: 'The catalogue is online', tone: 'success' })}>
          Publish
        </Button>
      ),
      content: <p className="text-sm">The products appear on the site at once; the two without a price stay hidden.</p>,
    },
  ]
  return (
    <div className="w-full max-w-2xl">
      {/* navigable="all": every title opens its step, whatever comes before. -1: none is open. */}
      <Stepper steps={steps} current={open} onStepChange={setOpen} navigable="all" orientation="vertical" />
    </div>
  )
}
