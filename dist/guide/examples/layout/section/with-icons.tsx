import {
  buttonClassName,
  DescriptionList,
  Section,
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  TextLink,
} from 'ioiti-ui'
import { GitPullRequest, ShieldCheck, Sparkles } from 'lucide-react'

export default function SectionWithIcons() {
  return (
    <Sheet>
      <SheetTrigger className={buttonClassName({ variant: 'outline', size: 'sm' })}>Endpoint 9.5.0, with icons</SheetTrigger>
      <SheetContent size="lg" fullWidthBelow={640}>
        <SheetHeader>
          <SheetTitle>Endpoint 9.5.0</SheetTitle>
          <SheetDescription>A minor version, which waits for a maintainer.</SheetDescription>
        </SheetHeader>
        <SheetBody>
          {/* An icon in the bar's place: every part of the sheet has one, or none. */}
          <Section
            icon={<GitPullRequest />}
            title="Its rule changes"
            description="Started by Alice, merged and deployed in production."
            action={<TextLink href="/components/layout" variant="quiet">Pull request #10</TextLink>}
          >
            <p className="text-sm">Endpoint 9.5.0: the rules to change before the upgrade.</p>
          </Section>
          <Section icon={<Sparkles />} title="What changed" description="2 changes in 1 version, from the vendor’s notes.">
            <p className="text-sm">A process’s name is written in lower case on Windows, and a host’s time zone is read from its own settings.</p>
          </Section>
          <Section icon={<ShieldCheck />} title="The rules it reaches" description="3 deployed rules read its data.">
            <DescriptionList
              items={[
                { term: 'Admin sign-in from abroad', details: 'Production' },
                { term: 'Scheduled task created', details: 'Production, Sandbox' },
                { term: 'Remote desktop brute force', details: 'Production' },
              ]}
            />
          </Section>
        </SheetBody>
      </SheetContent>
    </Sheet>
  )
}
