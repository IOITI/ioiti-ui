import { AnnotatedSection, Field, Input, Panel, Switch, TextLink } from 'ioiti-ui'

export default function AnnotatedSettings() {
  return (
    <Panel title="Settings" description="What the shop says, and whom it tells.">
      {/* Each group beside what it does; under it on a phone. In a panel, an h3 a step smaller than its title. */}
      <AnnotatedSection title="The shop" description="Its name and its address, as customers read them on an order.">
        <div className="grid max-w-md gap-4">
          <Field label="Name" htmlFor="annotated-name">
            <Input id="annotated-name" defaultValue="Atelier Brun" />
          </Field>
          <Field label="Email" htmlFor="annotated-email">
            <Input id="annotated-email" type="email" defaultValue="bonjour@atelier-brun.example" />
          </Field>
        </div>
      </AnnotatedSection>
      <AnnotatedSection
        title="Notifications"
        description="Sent to everyone who may change the shop."
        action={<TextLink href="/components/layout" variant="quiet">Who they are</TextLink>}
      >
        <div className="grid max-w-md gap-4">
          <Switch label="A new order" description="As soon as it is placed" defaultChecked />
          <Switch label="Weekly summary" description="Every Monday, by email" />
        </div>
      </AnnotatedSection>
    </Panel>
  )
}
