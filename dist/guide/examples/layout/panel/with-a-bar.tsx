import { DescriptionList, Panel, Section, TextLink } from 'ioiti-ui'

export default function PanelWithABar() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* The panel the page is about: its parts have no bar of their own. */}
      <Panel bar title="Order 2026-0042" description="Placed by Acme on Monday." action={<TextLink href="/components/layout" variant="quiet">Change</TextLink>}>
        <Section title="Delivery">
          <DescriptionList
            items={[
              { term: 'Warehouse', details: 'Lyon, dock 4' },
              { term: 'Carrier', details: 'Next-day road freight' },
            ]}
          />
        </Section>
      </Panel>
      <Panel title="Customer" description="Who ordered, and how to write to them.">
        <DescriptionList
          items={[
            { term: 'Name', details: 'Acme' },
            { term: 'Email', details: 'orders@acme.example' },
          ]}
        />
      </Panel>
    </div>
  )
}
