import { ScrollProgressNav } from 'ioiti-ui'
import { useRef } from 'react'

// The level of each heading: a part of a part is set in under it.
const PARTS = [
  { id: 'lease-term', label: 'How long the lease lasts', level: 2, text: 'Twelve months from the day the keys are handed over, then month by month until one of you ends it.' },
  { id: 'lease-notice', label: 'Ending it', level: 3, text: 'Two months’ notice in writing from the tenant, three from the landlord. The month under way counts whole.' },
  { id: 'lease-rent', label: 'Rent and charges', level: 2, text: 'Due on the first of each month. The charges are settled once a year against the building’s own accounts.' },
  { id: 'lease-review', label: 'When the rent is reviewed', level: 3, text: 'Once a year at most, on the lease’s own date, by the index published the quarter before.' },
  { id: 'lease-repairs', label: 'Who repairs what', level: 2, text: 'What wears out in daily use is the tenant’s. The heating, the roof, the windows and the pipes are the landlord’s.' },
  { id: 'lease-visits', label: 'Visits by the landlord', level: 2, text: 'On a day agreed two days ahead, but for a leak or a fire.' },
]

export default function ScrollProgressNavSide() {
  const frame = useRef<HTMLDivElement>(null)
  return (
    <div ref={frame} className="grid h-80 grid-cols-[minmax(0,1fr)_12rem] gap-8 overflow-y-auto rounded-xl border border-border/70 px-4 pb-4">
      <div>
        {PARTS.map((part) => (
          <section key={part.id} id={part.id} className="scroll-mt-4 pt-6 pb-2 last:min-h-72">
            <h3 className="text-sm font-semibold">{part.label}</h3>
            <p className="mt-2 max-w-prose text-sm text-muted-foreground">{part.text}</p>
          </section>
        ))}
      </div>
      <ScrollProgressNav
        mode="side"
        label="In this lease"
        containerRef={frame}
        className="max-h-64"
        sections={PARTS.map(({ id, label, level }) => ({ id, label, level, href: `#${id}` }))}
      />
    </div>
  )
}
