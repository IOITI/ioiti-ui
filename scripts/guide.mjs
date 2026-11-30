// The guide an application's agents read (dist/guide/), made from what the gallery shows of each component: its
// guidelines (design-system/components/<Name>/README.md), its props (gallery/src/props.json), its examples
// (gallery/src/components/<category>/<family>/<example>.tsx) and when to choose it (each category.ts). Nothing is
// written twice: a guideline changed is the gallery's page and the guide's file changed.
//
//   node scripts/guide.mjs              dist/guide/ written (npm run build does it)
//   node scripts/guide.mjs --template   the starter template's AGENTS.md given the block of today
//   node scripts/guide.mjs --check      fails where the template's block is not today's (npm run lint)
//
// dist/guide/ holds:
//   AGENTS.md              the rules and the list of the components, to read where it stands
//   block.md               the same with its two places left to write ({guide}, {package}): what `npx ioiti-ui guide`
//                          writes into an application's AGENTS.md
//   components/<Name>.md   a component: its guidelines, its props, its examples
//   examples/, samples/    each example's code, as the gallery shows it, and the data they share
//
// Tailwind does not read it (design.css: `@source not "../guide"`): a class named here is no class of an application.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const ts = createRequire(import.meta.url)('typescript')

const COMPONENTS = join(root, 'gallery/src/components')
const GUIDELINES = join(root, 'design-system/components')
const TEMPLATE = 'templates/app/AGENTS.md'
/** Where the guide is from the root of an application that installed the package: what the template's block says. */
const INSTALLED = { guide: 'node_modules/ioiti-ui/dist/guide', package: 'node_modules/ioiti-ui' }

/** A module of data (no import left in it) read as it is written: compiled, then imported from memory. */
async function dataOf(source) {
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } })
  return import(/* @vite-ignore */ `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)
}

/** The block's marks and how it is written into a file: the command's own (src/doctor/block.ts). */
export const block = await dataOf(readFileSync(join(root, 'src/doctor/block.ts'), 'utf8'))

/** The categories' order, the sidebar's (gallery/src/catalogue/catalogue.ts). */
function order() {
  const source = readFileSync(join(root, 'gallery/src/catalogue/catalogue.ts'), 'utf8')
  const list = source.match(/export const ORDER = \[([\s\S]*?)\] as const/)?.[1]
  if (!list) throw new Error('guide: gallery/src/catalogue/catalogue.ts no longer says ORDER as a list')
  return [...list.matchAll(/'([^']+)'/g)].map(([, slug]) => slug)
}

/**
 * Every category, in order: its category.ts read as data. Its one import that is not a type is its icon, which the
 * guide does not draw: taken out, so that the file needs nothing to be read.
 */
export async function categories() {
  const slugs = order()
  const found = []
  for (const name of readdirSync(COMPONENTS).sort()) {
    const file = join(COMPONENTS, name, 'category.ts')
    if (!existsSync(file)) continue
    const source = readFileSync(file, 'utf8')
      .replace(/^import \{ \w+ \} from 'lucide-react'\n/m, '')
      .replace(/^(\s*)icon: \w+,\n/m, '')
    if (/^import (?!type )/m.test(source)) throw new Error(`guide: ${name}/category.ts imports more than its icon and its type`)
    found.push((await dataOf(source)).default)
  }
  const rank = (slug) => (slugs.includes(slug) ? slugs.indexOf(slug) : slugs.length)
  return found.sort((a, b) => rank(a.slug) - rank(b.slug))
}

/** A component's guidelines, as they are written. */
export function guidelinesOf(family) {
  const file = join(GUIDELINES, family.name, 'README.md')
  if (!existsSync(file)) throw new Error(`guide: ${family.name} has no guidelines (design-system/components/${family.name}/README.md)`)
  return readFileSync(file, 'utf8')
}

/** Its summary: the first paragraph under its title, on one line. */
export function summaryOf(markdown) {
  const paragraphs = markdown.split(/\n\s*\n/).map((paragraph) => paragraph.trim())
  return (paragraphs.find((paragraph) => paragraph && !paragraph.startsWith('#')) ?? '').replace(/\s*\n\s*/g, ' ')
}

/** A line of the gallery's Markdown as the guide says it: a link to a page of the gallery is its words alone. */
const said = (text) => text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')

/**
 * What a component is, in a few words: the first sentence of its summary, up to its colon where it has one (what comes
 * after says how it is drawn, which its own file says). The list is read at the start of every session: it stays short.
 */
function inShort(text) {
  const sentence = text.match(/^.*?\.(?=\s+[A-Z`*(]|\s*$)/s)?.[0] ?? text
  const colon = sentence.search(/:\s/)
  return colon >= 20 ? `${sentence.slice(0, colon)}.` : sentence
}

/** The parts of a family worth naming beside it: those its own name does not already say (KpiGrid, of KpiTile). */
const partsOf = (family) => family.names.filter((name) => name !== family.name && !name.startsWith(family.name))

/** The list of the components: by category, each family on a line with when it is the one to use. */
export function listOf(groups) {
  const lines = []
  for (const category of groups) {
    lines.push('', `**${category.label}**`, '')
    const when = new Map((category.choose?.rows ?? []).map((row) => [row.family, row.when]))
    for (const family of category.families) {
      const names = [family.name, ...partsOf(family)].map((name) => `\`${name}\``).join(', ')
      const from = family.entry && family.entry !== 'ioiti-ui' ? ` (from \`${family.entry}\`)` : ''
      const what = said(when.get(family.slug) ?? inShort(summaryOf(guidelinesOf(family))))
      lines.push(`- ${names}${from}: ${what}`)
    }
  }
  return lines.join('\n')
}

/** The block's words, its two places left to write: the head (guide/head.md), then the list. */
export function wordsOf(groups) {
  return `${readFileSync(join(root, 'guide/head.md'), 'utf8').trim()}\n${listOf(groups)}\n`
}

const cell = (text) => text.replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ')

/** A component's props as a table: its own, then whose it takes besides. */
function propsOf(name, props) {
  const entry = props[name]
  if (!entry) return []
  const own = entry.props.filter((prop) => !prop.deprecated)
  const lines = [`### ${name}`, '']
  if (own.length) {
    lines.push('| Prop | Type | Default | What it does |', '|---|---|---|---|')
    for (const prop of own) {
      const type = prop.values?.length ? prop.values.map((value) => `\`${cell(value)}\``).join(' · ') : `\`${cell(prop.type)}\``
      const given = prop.required ? 'required' : prop.default ? `\`${cell(prop.default)}\`` : ''
      lines.push(`| \`${prop.name}\` | ${type} | ${given} | ${cell(prop.description ?? '')} |`)
    }
    lines.push('')
  }
  const { element, component } = entry.inherits ?? {}
  if (element) lines.push(`${own.length ? 'And' : 'It takes'} what a \`<${element}>\` takes.`, '')
  else if (component) lines.push(`${own.length ? 'And' : 'It takes'} what \`${component}\` takes.`, '')
  else if (!own.length) lines.push('It takes no prop.', '')
  return lines
}

/** A component's file: its guidelines, the line that imports it, its props, its examples and where their code is. */
export function componentFile(category, family, props) {
  const lines = [guidelinesOf(family).trim(), '', '## Import', '', '```tsx', `import { ${family.names.join(', ')} } from '${family.entry ?? 'ioiti-ui'}'`, '```', '', '## Props', '']
  for (const name of family.names) lines.push(...propsOf(name, props))
  lines.push('## Examples', '', 'Each is a file, written as an application would write it.', '')
  for (const example of family.examples) {
    const path = `../examples/${category.slug}/${family.slug}/${example.id}.tsx`
    lines.push(`- **${example.title}** (\`${path}\`)${example.description ? `: ${example.description}` : ''}`)
  }
  return `${lines.join('\n')}\n`
}

/** Every example's file, as the guide holds it: `<category>/<family>/<example>.tsx`. */
export function examplePaths(groups) {
  return groups.flatMap((category) =>
    category.families.flatMap((family) => family.examples.map((example) => `${category.slug}/${family.slug}/${example.id}.tsx`)),
  )
}

/** The gallery's pages of each shape of page, shipped as the guide's patterns. */
export const PATTERNS = ['DashboardPattern', 'ListPattern', 'RecordPattern', 'BoardPattern', 'SettingsPattern', 'ToolPattern']

/** The guide written whole into a folder (dist/guide), in place of what it held. */
export async function writeGuide(out = join(root, 'dist/guide')) {
  const groups = await categories()
  const props = JSON.parse(readFileSync(join(root, 'gallery/src/props.json'), 'utf8'))
  const words = wordsOf(groups)
  rmSync(out, { recursive: true, force: true })
  mkdirSync(join(out, 'components'), { recursive: true })
  writeFileSync(join(out, 'block.md'), words)
  // Read where it stands: the guide beside it, the package two folders up.
  writeFileSync(join(out, 'AGENTS.md'), words.replaceAll('{guide}/', '').replaceAll('{package}', '../..'))
  for (const category of groups) {
    for (const family of category.families) writeFileSync(join(out, 'components', `${family.name}.md`), componentFile(category, family, props))
  }
  for (const path of examplePaths(groups)) {
    mkdirSync(dirname(join(out, 'examples', path)), { recursive: true })
    cpSync(join(COMPONENTS, path), join(out, 'examples', path))
  }
  // The data the examples share: `../../../samples/` from an example is the guide's samples/, as it is the gallery's.
  cpSync(join(root, 'gallery/src/samples'), join(out, 'samples'), { recursive: true })
  // The pages of each shape, as an application writes them: `../samples/` from a pattern is the guide's, as from the gallery's.
  mkdirSync(join(out, 'patterns'), { recursive: true })
  for (const name of PATTERNS) cpSync(join(root, 'gallery/src/pages', `${name}.tsx`), join(out, 'patterns', `${name}.tsx`))
  return { components: groups.reduce((count, category) => count + category.families.length, 0), examples: examplePaths(groups).length }
}

/** The template's AGENTS.md with the block of today. */
export async function templateWith() {
  const text = readFileSync(join(root, TEMPLATE), 'utf8')
  return { text, written: block.withBlock(text, block.blockFor(wordsOf(await categories()), INSTALLED)) }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes('--check') || process.argv.includes('--template')) {
    const { text, written } = await templateWith()
    if (written === text) console.log(`guide: ${TEMPLATE} holds the block of today (the rules, the list of the components)`)
    else if (process.argv.includes('--check')) {
      console.error(`guide: ${TEMPLATE} holds a block that is no longer today's (a guideline, a category or guide/head.md changed): node scripts/guide.mjs --template`)
      process.exit(1)
    } else {
      writeFileSync(join(root, TEMPLATE), written)
      console.log(`guide: ${TEMPLATE} written with the block of today`)
    }
  } else {
    const { components, examples } = await writeGuide()
    console.log(`guide: dist/guide written, ${components} components and ${examples} examples`)
  }
}
