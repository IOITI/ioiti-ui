import { DescriptionList, Panel, Section, TextLink } from 'ioiti-ui'
import { CalendarClock, MapPin } from 'lucide-react'

export default function SectionInAPanel() {
  return (
    <div className="grid gap-6">
      <Panel title="Delivery" description="Where and when an order leaves.">
        {/* In a panel, its parts are h3s a step smaller than the panel's title: never larger than what holds them. */}
        <Section title="Where" action={<TextLink href="/components/layout" variant="quiet">Change</TextLink>}>
          <DescriptionList
            items={[
              { term: 'Warehouse', details: 'Lyon, dock 4' },
              { term: 'Carrier', details: 'Next-day road freight' },
            ]}
          />
        </Section>
        <Section title="When" description="The cut-off is the warehouse's, in its own time zone.">
          <DescriptionList
            items={[
              { term: 'Cut-off', details: 'Noon' },
              { term: 'Days', details: 'Monday to Friday' },
            ]}
          />
        </Section>
      </Panel>
      <Panel title="Returns" description="Where and when an order comes back.">
        {/* With icons, in smaller tiles than a sheet's: every part of the panel has one, or none. */}
        <Section
          icon={<MapPin />}
          title="Where"
          description="The customer chooses."
          action={<TextLink href="/components/layout" variant="quiet">Change</TextLink>}
        >
          <DescriptionList
            items={[
              { term: 'Drop-off', details: 'Any post office' },
              { term: 'Sent to', details: 'Lyon, dock 2' },
            ]}
          />
        </Section>
        <Section icon={<CalendarClock />} title="When">
          <DescriptionList
            items={[
              { term: 'Accepted for', details: '30 days' },
              { term: 'Refunded within', details: '5 days' },
            ]}
          />
        </Section>
      </Panel>
    </div>
  )
}
