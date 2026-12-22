import { Button, ContextMeter, Popover, PromptComposer, useLocale } from 'ioiti-ui'
import { ChevronDown, Gauge } from 'lucide-react'
import { useState } from 'react'

const TOTAL = 200_000
const PARTS = [
  { label: 'Conversation', value: 42_800 },
  { label: 'Tools', value: 24_000 },
  { label: 'System prompt', value: 12_000 },
  { label: 'Files attached, and what was read from them', value: 6_400 },
]

export default function ContextMeterInAComposer() {
  const [value, setValue] = useState('')
  const { locale } = useLocale()
  const used = PARTS.reduce((sum, part) => sum + part.value, 0)
  // The button's figures, as the meter writes them: compact, and a share to the unit.
  const figures = `${new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(used)} · ${new Intl.NumberFormat(locale, { style: 'percent' }).format(used / TOTAL)}`
  return (
    <PromptComposer
      label="Ask the assistant"
      value={value}
      onChange={setValue}
      onSubmit={() => setValue('')}
      controls={
        <>
          <Button size="sm" variant="ghost" rightIcon={<ChevronDown className="size-3.5" />}>
            Model 2
          </Button>
          <Popover
            label="Context window"
            side="top"
            width={320}
            trigger={
              // Named by the figures it shows (WCAG 2.5.3, label in name), what they are said before them.
              <Button size="sm" variant="ghost" leftIcon={<Gauge className="size-3.5" />}>
                <span className="sr-only">Context used: </span>
                <span className="tabular-nums">{figures}</span>
              </Button>
            }
          >
            <ContextMeter total={TOTAL} parts={PARTS} model="Model 2">
              <p>Older turns are summarised once the window is nearly full.</p>
            </ContextMeter>
          </Popover>
        </>
      }
    />
  )
}
