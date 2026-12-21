import {
  Badge,
  Button,
  buttonClassName,
  Section,
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  TextLink,
} from 'ioiti-ui'

const CHANGES = [
  { kind: 'Enhancement', text: 'A process’s name is written in lower case on Windows.' },
  { kind: 'Fix', text: 'A host’s time zone is read from its own settings.' },
]

const RULES = [
  { name: 'Admin sign-in from abroad', where: 'Production' },
  { name: 'Scheduled task created', where: 'Production, Sandbox' },
  { name: 'Remote desktop brute force', where: 'Production' },
]

export default function SectionInASheet() {
  return (
    <Sheet>
      <SheetTrigger className={buttonClassName({ variant: 'outline', size: 'sm' })}>Endpoint 9.4.0 → 9.5.0</SheetTrigger>
      <SheetContent size="lg" fullWidthBelow={640}>
        <SheetHeader>
          <SheetTitle>Endpoint 9.4.0 → 9.5.0</SheetTitle>
          <SheetDescription>A minor version, which waits for a maintainer.</SheetDescription>
        </SheetHeader>
        <SheetBody>
          {/* Each part under its title, a line between two; an h3 under the sheet's title. */}
          <Section
            title="Its rule changes"
            description="Started by Alice, merged and deployed in production."
            action={<TextLink href="/components/layout" variant="quiet">Pull request #10</TextLink>}
          >
            <p className="text-sm">Endpoint 9.5.0: the rules to change before the upgrade.</p>
          </Section>
          <Section title="What changed" description="2 changes in 1 version, from the vendor’s notes.">
            {/* A part of a part: an h4, a step smaller, without a bar. */}
            <Section title="9.5.0">
              <ul className="space-y-2 text-sm">
                {CHANGES.map((change) => (
                  <li key={change.text} className="flex flex-wrap items-baseline gap-2">
                    <Badge variant="outline">{change.kind}</Badge>
                    <span>{change.text}</span>
                  </li>
                ))}
              </ul>
            </Section>
          </Section>
          <Section title="The rules it reaches" description="3 deployed rules read its data.">
            <ul className="divide-y divide-border/40 text-sm">
              {RULES.map((rule) => (
                <li key={rule.name} className="py-2">
                  <p>{rule.name}</p>
                  <p className="text-xs text-muted-foreground">{rule.where}</p>
                </li>
              ))}
            </ul>
          </Section>
        </SheetBody>
        <SheetFooter>
          <SheetClose className={buttonClassName({ variant: 'ghost', size: 'sm' })}>Close</SheetClose>
          <Button size="sm">Upgrade</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
