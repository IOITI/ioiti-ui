import { DescriptionList, Panel, Section, TextLink } from 'ioiti-ui'

export default function SectionInAPanel() {
  return (
    <Panel title="Delivery" description="Where and when an order leaves.">
      {/* In a panel, its parts are h3s at the panel title's size: never larger than what holds them. */}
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
  )
}
