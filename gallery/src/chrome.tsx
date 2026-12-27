import { DropdownMenu, IconButton, Kbd, LookPicker, SidebarFooterButton, SpotlightSearch, StateChip, ThemeToggle, useTheme } from 'ioiti-ui'
import { RouterAppShell } from 'ioiti-ui/react-router'
import { Languages, OctagonAlert, RotateCcw, Search } from 'lucide-react'
import { useState } from 'react'

import packageJson from '../../package.json'
import { FAMILIES, plainSummary } from './catalogue/catalogue'
import { LANGUAGES, useGalleryLanguage } from './language-context'
import type { GalleryLanguage } from './language-context'
import { useGalleryMotion } from './motion-context'
import { MENU, PAGES } from './routes'

/**
 * What ⌘K finds: the pages, the categories, then each component by its name, its parts, its former names and what it
 * does, then each example (`#its-part` of its component's page).
 */
const ITEMS = [
  ...PAGES.filter((page) => !page.family).map((page) => ({
    id: page.id,
    title: page.label,
    category: page.category ? 'Groups of components' : page.section,
    description: page.category?.summary,
    href: page.path,
    icon: page.icon,
  })),
  ...FAMILIES.map(({ family, category, path }) => ({
    id: path,
    title: family.name,
    category: 'Components',
    description: plainSummary(family),
    keywords: [...family.names, ...(family.formerly ?? []), ...(family.keywords ?? []), category.label],
    href: path,
  })),
  ...FAMILIES.flatMap(({ family, path }) =>
    family.examples.map((example) => ({
      id: `${path}#${example.id}`,
      title: `${family.name}: ${example.title}`,
      category: 'Examples',
      description: example.description,
      keywords: family.names,
      href: `${path}#${example.id}`,
    })),
  ),
]

/**
 * The gallery's own frame, the shell it shows: its menu, and ⌘K with a button for it, for every page, component and
 * example. On a phone, one bar, the search under the thumb.
 */
export function GalleryShell() {
  const [searching, setSearching] = useState(false)
  const search = () => setSearching(true)
  return (
    <>
      <RouterAppShell
        menu={MENU}
        appDetail={`v${packageJson.version}`}
        sidebarFooter={<ThemeFooterButton />}
        topBarChips={<GalleryChip />}
        topBarEnd={
          <>
            <IconButton
              label="Go to a page"
              hint={
                <span className="inline-flex items-center gap-2">
                  Go to a page <Kbd keys="mod+k" />
                </span>
              }
              icon={<Search />}
              onClick={search}
            />
            <Looks />
          </>
        }
        phoneBar={{ menuEnd: <Looks />, onSearch: search }}
      />
      {/* Its ⌘K a shortcut of the application's (listed by ?, as its label), pressed in it closing it; the pages
          chosen last offered first. */}
      <SpotlightSearch
        open={searching}
        onOpenChange={setSearching}
        enableGlobalShortcut
        remember="go-to"
        label="Go to a page"
        placeholder="A component, an example, a page…"
        grouped
        items={ITEMS}
      />
    </>
  )
}

/** What the gallery is seen in: the components' language, the accent and material, the theme. */
function Looks() {
  return (
    <>
      <LanguagePicker />
      <LookPicker />
      <ThemeToggle />
    </>
  )
}

/** The language of the components (and their formats): English or French. The gallery's own words stay English. */
function LanguagePicker() {
  const { language, setLanguage } = useGalleryLanguage()
  return (
    <DropdownMenu
      label="Language of the components"
      align="end"
      trigger={<IconButton label="Language of the components" hint="Language of the components" icon={<Languages />} />}
      items={[
        {
          type: 'radio',
          label: 'Components in',
          value: language,
          onValueChange: (value) => setLanguage(value as GalleryLanguage),
          options: (Object.keys(LANGUAGES) as GalleryLanguage[]).map((each) => ({ value: each, label: LANGUAGES[each].label })),
        },
      ]}
    />
  )
}

/** The state the Motion page brings into the top bar, to see it come. */
function GalleryChip() {
  const { alarmed } = useGalleryMotion()
  if (!alarmed) return null
  return (
    <StateChip
      href="/foundations/motion#state"
      tone="danger"
      icon={<OctagonAlert className="size-3.5" />}
      label="Payments down"
      hint="An example of a state not to miss, on whichever page one is: its chip leads to where it is dealt with."
    />
  )
}

/** The sidebar's own action: back to the theme of the system. */
function ThemeFooterButton() {
  const { setPreference } = useTheme()
  return <SidebarFooterButton icon={<RotateCcw />} label="Follow the system's theme" onClick={() => setPreference('system')} />
}
