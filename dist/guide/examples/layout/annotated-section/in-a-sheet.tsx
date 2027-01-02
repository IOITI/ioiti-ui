import {
  AnnotatedSection,
  Badge,
  Button,
  buttonClassName,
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
  { kind: 'Enhancement', text: 'A process’s name is written in lower case.' },
  { kind: 'Fix', text: 'A host’s time zone is read from its settings.' },
]

const RULES = [
  { name: 'Admin sign-in from abroad', where: 'Production' },
  { name: 'Scheduled task created', where: 'Production, Sandbox' },
  { name: 'Remote desktop brute force', where: 'Production' },
]

export default function AnnotatedSectionInASheet() {
  return (
    <Sheet>
      <SheetTrigger className={buttonClassName({ variant: 'outline', size: 'sm' })}>Endpoint 9.4.0 → 9.5.0</SheetTrigger>
      {/* A wide sheet: in a narrower one, the titles stand over what they head. */}
      <SheetContent size="lg" fullWidthBelow={640}>
        <SheetHeader>
          <SheetTitle>Endpoint 9.4.0 → 9.5.0</SheetTitle>
          <SheetDescription>A minor version, which waits for a maintainer.</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <AnnotatedSection
            title="Its rule changes"
            description="Started by Alice, merged and deployed in production."
            action={<TextLink href="/components/layout" variant="quiet">Pull request #10</TextLink>}
          >
            <p className="text-sm">Endpoint 9.5.0: the rules to change before the upgrade.</p>
          </AnnotatedSection>
          <AnnotatedSection title="What changed" description="2 changes in 1 version, from the vendor’s notes.">
            <ul className="space-y-3 text-sm">
              {CHANGES.map((change) => (
                <li key={change.text} className="space-y-1">
                  <Badge variant="outline">{change.kind}</Badge>
                  <p>{change.text}</p>
                </li>
              ))}
            </ul>
          </AnnotatedSection>
          <AnnotatedSection title="The rules it reaches" description="3 deployed rules read its data.">
            <ul className="divide-y divide-border/40 text-sm">
              {RULES.map((rule) => (
                <li key={rule.name} className="py-2 first:pt-0">
                  <p>{rule.name}</p>
                  <p className="text-xs text-muted-foreground">{rule.where}</p>
                </li>
              ))}
            </ul>
          </AnnotatedSection>
        </SheetBody>
        <SheetFooter>
          <SheetClose className={buttonClassName({ variant: 'ghost', size: 'sm' })}>Close</SheetClose>
          <Button size="sm">Upgrade</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
