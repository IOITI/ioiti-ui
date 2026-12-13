import { AnnotatedSection, Field, Input, Panel, Switch, TextLink } from 'ioiti-ui'
import { createRoot } from 'react-dom/client'

createRoot(document.getElementById('root')!).render(
  <div className="p-5">
    <Panel title="Settings" description="What the shop says, and whom it tells.">
      <AnnotatedSection title="The shop" description="Its name, as customers read it on an order.">
        <div className="max-w-md">
          <Field label="Name" htmlFor="shop-name">
            <Input id="shop-name" defaultValue="Atelier Brun" />
          </Field>
        </div>
      </AnnotatedSection>
      <AnnotatedSection
        title="Notifications"
        description="Sent to everyone who may change the shop."
        action={<TextLink href="#who" variant="quiet">Who they are</TextLink>}
      >
        <div className="grid max-w-md gap-4">
          <Switch label="A new order" description="As soon as it is placed" defaultChecked />
          <Switch label="Weekly summary" description="Every Monday, by email" />
        </div>
      </AnnotatedSection>
    </Panel>
  </div>,
)
