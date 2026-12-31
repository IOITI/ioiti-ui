// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

// The guide's own script (scripts/guide.mjs), which the build runs: what it writes is read here as it writes it.
import { categories, componentFile, examplePaths, listOf, PATTERNS, wordsOf } from '../../../scripts/guide.mjs'
import { CATEGORIES, FAMILIES } from './catalogue'
import { COMPONENT_PROPS } from './props'

const groups = await categories()
const list = listOf(groups)
const COMPONENTS = join(import.meta.dirname, '..', 'components')

describe('the guide an application\'s agents read', () => {
  it('reads the categories the gallery shows, in its order', () => {
    expect(groups.map((category) => category.slug)).toEqual(CATEGORIES.map((category) => category.slug))
    expect(groups.flatMap((category) => category.families.map((family) => family.name))).toEqual(
      FAMILIES.map(({ family }) => family.name),
    )
  })

  it('lists every family once, by its name, with the entry it is imported from when it is not the package\'s own', () => {
    for (const { family } of FAMILIES) {
      const lines = list.split('\n').filter((line) => line.startsWith(`- \`${family.name}\``))
      expect(lines, family.name).toHaveLength(1)
      if (family.entry && family.entry !== 'ioiti-ui') expect(lines[0], family.name).toContain(`(from \`${family.entry}\`)`)
    }
  })

  it('says of a family what its category\'s "Which one?" says, where it has a row there', () => {
    for (const category of CATEGORIES) {
      for (const row of category.choose?.rows ?? []) {
        const family = category.families.find((candidate) => candidate.slug === row.family)
        const line = list.split('\n').find((candidate) => candidate.startsWith(`- \`${family?.name}\``))
        // A link to a page of the gallery is its words alone: the guide is read where the gallery is not.
        expect(line, row.family).toContain(row.when.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1'))
      }
    }
    expect(list).not.toMatch(/\]\(/)
  })

  it('stays short: it is read at the start of every session', () => {
    const words = wordsOf(groups)
    // About ten words a family more (the list has a line for each): 2,900 until 1.11.0, work that ends and what moves; 2,965 until
    // 1.14.0, five families, and what an application's own markup takes; 3,085 until 1.18.0.
    expect(words.split(/\s+/).length).toBeLessThan(3095)
    // Its two places, left for the file that will hold it; nothing else left to write.
    expect(words).toContain('{guide}/components/<Name>.md')
    expect(words).toContain('{package}/CHANGELOG.md')
    expect(words.replaceAll('{guide}', '').replaceAll('{package}', '')).not.toMatch(/\{[a-z]+\}/)
  })

  it('gives each family a file: its guidelines, its import, the props of each of its names, its examples', () => {
    for (const { category, family } of FAMILIES) {
      const file = componentFile(category, family, COMPONENT_PROPS)
      expect(file.startsWith(`# ${family.name}\n`), family.name).toBe(true)
      expect(file, family.name).toContain(`import { ${family.names.join(', ')} } from '${family.entry ?? 'ioiti-ui'}'`)
      for (const name of family.names) expect(file, `${family.name}: ${name}`).toContain(`\n### ${name}\n`)
      for (const example of family.examples) {
        expect(file, `${family.name}: ${example.id}`).toContain(`(\`../examples/${category.slug}/${family.slug}/${example.id}.tsx\`)`)
      }
      // Its own headings come after the guidelines', which may have theirs (## Accessibility).
      expect(file.indexOf('\n## Import\n')).toBeLessThan(file.indexOf('\n## Props\n'))
      expect(file.indexOf('\n## Props\n')).toBeLessThan(file.indexOf('\n## Examples\n'))
    }
  })

  it('names only examples that are files', () => {
    const paths = examplePaths(groups)
    expect(paths.length).toBe(FAMILIES.reduce((count, { family }) => count + family.examples.length, 0))
    for (const path of paths) expect(existsSync(join(COMPONENTS, path)), path).toBe(true)
  })

  it('names each page shape it ships, and each is a page of the gallery that imports only what an application would', () => {
    const words = wordsOf(groups)
    for (const name of PATTERNS) {
      expect(words, name).toContain(`\`${name}\``)
      const file = join(COMPONENTS, '..', 'pages', `${name}.tsx`)
      expect(existsSync(file), file).toBe(true)
      const imports = [...readFileSync(file, 'utf8').matchAll(/from '([^']+)'/g)].map(([, from]) => from)
      // The package's entries, React and its router, TanStack Query, the icons, and the guide's samples beside them.
      for (const from of imports) expect(from, `${name} imports ${from}`).toMatch(/^(ioiti-ui(\/[a-z-]+)?|react|react-router|@tanstack\/react-query|lucide-react|\.\.\/samples\/[a-z]+)$/)
    }
  })
})
