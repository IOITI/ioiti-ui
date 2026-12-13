import { Badge, DescriptionList, Panel, Section, TextLink } from 'ioiti-ui'
import { Clock, Warehouse } from 'lucide-react'
import { createRoot } from 'react-dom/client'

function Preview() {
  return (
    <div className="grid items-start gap-4 p-5 md:grid-cols-2">
      {/* As in a sheet's body: a title well above the text, its bar, a line between two parts. */}
      <div className="rounded-2xl border border-border bg-surface p-5">
        <Section title="What changed" description="2 changes in 1 version." action={<TextLink href="#notes" variant="quiet">Notes</TextLink>}>
          <p className="flex flex-wrap items-baseline gap-2 text-sm">
            <Badge variant="outline">Fix</Badge>
            A host’s time zone is read from its own settings.
          </p>
        </Section>
        <Section title="The rules it reaches" description="3 deployed rules read its data.">
          <ul className="divide-y divide-border/40 text-sm">
            <li className="py-2">Admin sign-in from abroad</li>
            <li className="py-2">Scheduled task created</li>
          </ul>
        </Section>
      </div>
      <Panel title="Delivery" description="In a panel, at its title’s size, with icons.">
        <Section icon={<Warehouse />} title="Where">
          <DescriptionList items={[{ term: 'Warehouse', details: 'Lyon, dock 4' }]} />
        </Section>
        <Section icon={<Clock />} title="When">
          <DescriptionList items={[{ term: 'Cut-off', details: 'Noon' }]} />
        </Section>
      </Panel>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Preview />)
