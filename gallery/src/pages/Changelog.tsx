import { EmptyText, InlineMarkdown, Markdown, PageHeader, Panel, TextLink } from 'ioiti-ui'

import changelog from '../../../CHANGELOG.md?raw'
import { compareVersions, linksOf, notesOf, parseChangelog, SECTIONED_FROM, UNRELEASED } from '../../../scripts/changelog.mjs'
import { openingOf } from '../catalogue/documents'
import { GalleryLink } from '../catalogue/GalleryLink'
import { REPOSITORY } from '../catalogue/shipped'

// The CHANGELOG as it is written, read as the scripts read it: its title and first paragraph the page's header, what
// follows them and the list of versions in a first panel, then a panel for each version.
const { head, versions: all } = parseChangelog(changelog)
const { title, summary, rest } = openingOf(head.join('\n'))

/** The links of its foot (`[0.30.0]: https://…`): where a version's name in brackets leads, in any part of it. */
const foot = linksOf(all)
const withLinks = (text: string) => [text, '', ...foot].join('\n')

/**
 * What is drawn here: what is not released yet, and the versions written in sections (Added, Changed…). The notes before
 * them are one list each, written for the application the design was taken from: on GitHub.
 */
const versions = all
  .filter(({ name }) => name === UNRELEASED || compareVersions(name, SECTIONED_FROM) >= 0)
  .map((version) => ({
    name: version.name,
    date: version.date ?? undefined,
    notes: notesOf(version),
    /** Its anchor: `v0.30.0`, `unreleased`. */
    id: version.name === UNRELEASED ? 'unreleased' : `v${version.name}`,
    href: foot.find((line) => line.startsWith(`[${version.name}]: `))?.split(' ')[1],
  }))

export function Changelog() {
  return (
    <>
      <PageHeader title={title} description={<InlineMarkdown content={summary} />} />
      <Panel>
        <Markdown content={withLinks(rest)} density="compact" />
        <nav aria-label="Versions" className="mt-4">
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {versions.map((version) => (
              <li key={version.id}>
                <TextLink href={`#${version.id}`} variant="hover">
                  {version.name}
                </TextLink>
              </li>
            ))}
          </ul>
        </nav>
      </Panel>
      {versions.map(({ id, name, date, notes, href }) => (
        <Panel
          key={id}
          id={id}
          title={
            href ? (
              <GalleryLink href={href} variant="hover">
                {name}
              </GalleryLink>
            ) : (
              name
            )
          }
          description={date}
          className="scroll-mt-14"
        >
          {notes ? <Markdown content={withLinks(notes)} density="compact" /> : <EmptyText>Nothing yet.</EmptyText>}
        </Panel>
      ))}
      <p className="text-sm text-muted-foreground">
        Before {SECTIONED_FROM}, each version's notes are one list:{' '}
        <TextLink href={`${REPOSITORY}/blob/main/CHANGELOG.md`} reloadDocument>
          CHANGELOG.md, on GitHub
        </TextLink>
        .
      </p>
    </>
  )
}
