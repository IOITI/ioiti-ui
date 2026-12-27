// What neither TypeScript nor the linter checks in the package's code:
//
// - every relative import of src/ ends in `.js`: Node's ESM loader, which an application's tests
//   may run the package with, does not guess extensions (scripts/fix-imports.mjs adds them);
// - nothing in src/ imports react-router but its adapter (src/react-router/) and the tests: the
//   core works without a router, or with another one;
// - nothing in src/ imports CodeMirror but the code editors' entry (src/code/): an application that
//   never edits code never bundles it, nor installs its packages;
// - nothing of the gallery imports the package's source: it imports `ioiti-ui`, as an application;
// - no name of the application ioiti-ui was made from (WATA, its broker) in the code an
//   application ships or starts from (src/, the gallery, the template): the docs say where it
//   comes from, the code does not.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

import ts from 'typescript'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const CODE = /\.(ts|tsx|js|mjs|css|html|json)$/
const SKIPPED = new Set(['node_modules', 'dist', '.vite'])

function filesUnder(folder) {
  const found = []
  let names
  try {
    names = readdirSync(join(root, folder))
  } catch {
    return found
  }
  for (const name of names) {
    if (SKIPPED.has(name)) continue
    const path = join(folder, name)
    if (statSync(join(root, path)).isDirectory()) found.push(...filesUnder(path))
    else if (CODE.test(name)) found.push(path)
  }
  return found
}

const problems = []
const IMPORT = /(?:\bfrom\s*|\bimport\s*\(?\s*)(['"])(\.{1,2}\/[^'"]*)\1/g
const ROUTER = /(?:\bfrom\s*|\bimport\s*\(?\s*)['"]react-router(?:\/[^'"]*)?['"]/
const CODEMIRROR = /(?:\bfrom\s*|\bimport\s*\(?\s*)['"]@(?:codemirror|lezer)\/[^'"]*['"]/
const TANSTACK = /(?:\bfrom\s*|\bimport\s*\(?\s*)['"]@tanstack\/react-query['"]/
const LIGHTWEIGHT = /(?:\bfrom\s*|\bimport\s*\(?\s*)['"]lightweight-charts['"]/
const ORIGIN = /\b(wata|saxo)\b/i

for (const file of filesUnder('src')) {
  if (!/\.(ts|tsx)$/.test(file)) continue
  const text = readFileSync(join(root, file), 'utf8')
  for (const [, , specifier] of text.matchAll(IMPORT)) {
    if (!/\.(js|css|json)$/.test(specifier.replace(/\?.*$/, ''))) problems.push(`${file}: "${specifier}" has no .js ending (node scripts/fix-imports.mjs ${file})`)
  }
  const isTest = /\.test\.(ts|tsx)$/.test(file) || file.startsWith(join('src', 'test'))
  if (ROUTER.test(text) && !file.startsWith(join('src', 'react-router')) && !isTest) {
    problems.push(`${file}: imports react-router, which only src/react-router/ may`)
  }
  if (CODEMIRROR.test(text) && !file.startsWith(join('src', 'code'))) {
    problems.push(`${file}: imports CodeMirror, which only src/code/ may`)
  }
  // What reads a query by its shape needs no TanStack Query: only the entry that runs one imports it.
  if (TANSTACK.test(text) && !file.startsWith(join('src', 'react-query')) && !isTest) {
    problems.push(`${file}: imports TanStack Query, which only src/react-query/ may (the core reads a query by its shape)`)
  }
  // The library is an optional peer: an application that never draws a candle never installs it.
  if (LIGHTWEIGHT.test(text) && !file.startsWith(join('src', 'candles')) && !isTest) {
    problems.push(`${file}: imports Lightweight Charts, which only src/candles/ may (an optional peer, for ioiti-ui/candles)`)
  }
}

// One focus ring, the design's (design.css): no component draws one of its own beside it. What a control means is a
// Hint, never a title (a title shows on none of a phone, a keyboard or a disabled control): ThemeToggle's is the
// original's, kept on purpose.
const OWN_RING = /focus-visible:ring|focus-visible:outline-none/
const TITLE_ON_CONTROL = /<(?:button|a|motion\.button)\b[^>]*?\stitle=/s
for (const file of filesUnder('src')) {
  if (!/\.tsx$/.test(file) || /\.test\.tsx$/.test(file)) continue
  const text = readFileSync(join(root, file), 'utf8')
  text.split('\n').forEach((line, index) => {
    if (OWN_RING.test(line)) problems.push(`${file}:${index + 1}: draws a focus ring of its own (the design's is the one)`)
  })
  if (file.endsWith(join('components', 'ThemeToggle.tsx'))) continue
  for (const match of text.matchAll(new RegExp(TITLE_ON_CONTROL, 'gs'))) {
    const line = text.slice(0, match.index).split('\n').length
    problems.push(`${file}:${line}: a title on a control: say it in a Hint`)
  }
}

// Text has a size by its role (design-system/guide/README.md, Type): Tailwind's text-xs (12px), text-sm (14px) and
// above, or one written by hand of 11px (a badge's count, a key, a chart's tick), 13px (code) or a display figure of
// 18px and more. Nothing under 11px, nothing in between: the scale drifted to 9, 10, 12.5 and 13.5px without it.
const TEXT_SIZE = /\btext-\[(\d+(?:\.\d+)?)px\]|\bfontSize:\s*['"](\d+(?:\.\d+)?)px['"]/g
const CLASS_OF = { 12: 'text-xs', 14: 'text-sm', 16: 'text-base' }
for (const file of [...filesUnder('src'), ...filesUnder(join('gallery', 'src')), ...filesUnder('templates')]) {
  if (!/\.(ts|tsx)$/.test(file) || /\.test\.(ts|tsx)$/.test(file)) continue
  readFileSync(join(root, file), 'utf8')
    .split('\n')
    .forEach((line, index) => {
      for (const match of line.matchAll(TEXT_SIZE)) {
        const px = Number(match[1] ?? match[2])
        if (px === 11 || px === 13 || px >= 18) continue
        if (CLASS_OF[px]) {
          if (match[1]) problems.push(`${file}:${index + 1}: text-[${px}px] is ${CLASS_OF[px]}`)
          continue
        }
        problems.push(`${file}:${index + 1}: text of ${px}px, off the scale (11px, text-xs, 13px for code, text-sm and up)`)
      }
    })
}

// A class that follows the place of what is around it among its siblings (`group-last:`) is a selector ending in `*`: for
// it, the browser restyles every element of the page each time a child of <body> comes or goes (a hint, a menu, a toast),
// 30 ms for 10,000 elements. What is around it says it of what it holds: `last:[&>[data-connector]]:hidden`.
const PLACE_AROUND = /(?<![\w-])(?:group|peer|in)-(?:first|last|only|odd|even|empty|nth)(?![\w])/
for (const file of [...filesUnder('src'), ...filesUnder(join('gallery', 'src')), ...filesUnder('templates')]) {
  if (!/\.(ts|tsx|css)$/.test(file) || /\.test\.(ts|tsx)$/.test(file)) continue
  readFileSync(join(root, file), 'utf8')
    .split('\n')
    .forEach((line, index) => {
      if (PLACE_AROUND.test(line) && !/^\s*(?:\/\/|\*)/.test(line)) problems.push(`${file}:${index + 1}: a class by the place of what is around it, for which every layer that opens restyles the whole page: last:[&>…]: on what is around it`)
    })
}

// framer-motion's `popLayout` adds a style sheet to the page for each thing that leaves, and takes it away after: at both,
// Safari styles every element of the page again, 300 ms for 23,000 of them. LeavesInPlace writes it on the element itself.
for (const file of filesUnder('src')) {
  if (!/\.(ts|tsx)$/.test(file) || /\.test\.(ts|tsx)$/.test(file)) continue
  readFileSync(join(root, file), 'utf8')
    .split('\n')
    .forEach((line, index) => {
      if (/(['"])popLayout\1/.test(line)) problems.push(`${file}:${index + 1}: framer-motion's popLayout, for which Safari styles the whole page again: LeavesInPlace (src/components/LeavesInPlace.tsx) around what leaves`)
    })
}

// One recipe per role (src/lib/recipes.ts, design-system/guide/README.md): a component names the design's tokens and
// recipes, never a colour, a shadow, a curve or a radius of its own. Each rule names what it refuses and what to write.
// The colours a class may not name by itself are the doctor's too, which reads an application's classes for them
// (src/doctor/patterns.ts): read here as they are written there, compiled and imported from memory.
const { HEX_IN_CLASS, PALETTE_STEP, WHITE_OR_BLACK } = await import(
  `data:text/javascript;base64,${Buffer.from(
    ts.transpileModule(readFileSync(join(root, 'src/doctor/patterns.ts'), 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    }).outputText,
  ).toString('base64')}`
)
const RECIPE_RULES = [
  [/var\(--font-(sans|mono|body|heading)/, "reads tokens.css's font names, which no face registers: font-sans / font-mono"],
  [new RegExp(`${HEX_IN_CLASS.source}|#[0-9a-fA-F]{6}\\b|\\brgba?\\(`), 'a colour written by hand: a token by role (recipes.ts)'],
  [PALETTE_STEP, "a palette's colour: a token by role (recipes.ts)"],
  [WHITE_OR_BLACK, 'white or black: a token by role (recipes.ts)'],
  [/(?<![\w-])shadow-(?:xs|sm|md|lg|xl|2xl)(?![\w-])|(?<!(?:accent|glass|inked):(?:hover:|active:)?)shadow-[[(](?!inset)/, 'a shadow of its own: shadow-elevated (it floats) or shadow-subtle; a look adds its glow (accent:, glass:) or its relief (inked:)'],
  [/(?<![\w-])rounded(?=[\s"'`])|rounded(?:-[a-z]{1,2})?-\[(?!(?:[0-4](?:\.\d+)?px|inherit|calc\(var\(--radius)[^\]]*\])/, 'a radius off the scale: rounded-sm/md/lg/xl/2xl/full by size'],
  [/(?<![\w-])transition-all(?![\w-])/, 'transition-all: the properties that change'],
  [/(?<![\w:-])motion-safe:transition-\S+ duration-\d/, 'a duration outside motion-safe: alone, it makes everything glide where motion is reduced: motion-safe:duration-200'],
  [/(?<![\w-])ease-(?:in|out|in-out)(?![\w-])|ease:\s*['"](?:easeIn|easeOut|easeInOut)['"]/, 'a curve of its own: ease-soft / ease-fast / ease-exit, or motionTransitions'],
  [/bg-surface\/50.*dark:bg-surface\/25|rounded-2xl.*border-border\/70|border-border\/70.*rounded-2xl/, "a section's frame written by hand: SECTION or SECTION_FRAME (recipes.ts)"],
  [/backdrop-blur|backdrop-filter|backdropFilter/, 'a blur of its own: the design blurs glass-tile and glass-float (and the scrim, SCRIM)'],
  [/\buseReducedMotion\b(?!Config)/, "framer's useReducedMotion follows the system only: useReducedMotionConfig"],
  [/\.matches\((['"]):focus-visible\1\)/, 'a focus the browser alone says is to be seen, one after a press too in Safari before 27: isFocusSeen (src/lib/focus-seen.ts)'],
  [/(?<![\w-])(?:aria-)?disabled:opacity-(?!50(?![\d]))/, 'disabled is 50% (DISABLED in recipes.ts)'],
  [/\b(?:initial|exit)=\{\{[^}]*\bscale:\s*0?\.9/, 'an entrance of its own: motionEntrances (src/lib/motion-recipes.ts), one for each role'],
]
// Where a rule does not apply: the recipes themselves, the looks' swatches (copies of accents.css and glass.css,
// tested), the motion tokens; and the 404's illustration, EasyUI's drawing kept as it was on purpose (its colours,
// its glows, its frosted glass, its springs and curve), the page around it on the rules.
const RECIPE_EXEMPT = {
  [join('src', 'lib', 'recipes.ts')]: /./,
  [join('src', 'components', 'look-swatches.ts')]: /./,
  // The colours a canvas chart is given where no stylesheet is read: a copy of theme.css's own, held to it by
  // gallery/src/tokens.test.ts, and the colour it makes see-through for a canvas.
  [join('src', 'lib', 'chart-canvas.ts')]: /colour written by hand/,
  [join('src', 'components', 'ui', 'not-found.tsx')]: /colour written by hand|palette's colour|white or black|shadow of its own|curve of its own|spring written by hand|blur of its own|entrance of its own/,
  // What appears in the page, not over it: a file in its list, the word of a drag come to its end.
  [join('src', 'components', 'ui', 'animated-file-upload.tsx')]: /entrance of its own/,
  [join('src', 'components', 'ui', 'drag-to-confirm.tsx')]: /entrance of its own/,
  // Where it is asked.
  [join('src', 'lib', 'focus-seen.ts')]: /the browser alone/,
}
const SPRING_BY_HAND = /\b(?:stiffness|damping|bounce)\s*:/
for (const file of filesUnder('src')) {
  if (!/\.(ts|tsx)$/.test(file) || /\.test\.(ts|tsx)$/.test(file) || file.startsWith(join('src', 'test'))) continue
  const exempt = RECIPE_EXEMPT[file]
  readFileSync(join(root, file), 'utf8')
    .split('\n')
    .forEach((line, index) => {
      if (/^\s*(\/\/|\*|\/\*)/.test(line)) return
      for (const [rule, says] of RECIPE_RULES) {
        if (rule.test(line) && !(exempt && exempt.test(says))) problems.push(`${file}:${index + 1}: ${says}`)
      }
      if (SPRING_BY_HAND.test(line) && !file.endsWith(join('lib', 'motion-tokens.ts')) && !(exempt && exempt.test('spring written by hand'))) {
        problems.push(`${file}:${index + 1}: a spring written by hand: motionTransitions (src/lib/motion-tokens.ts)`)
      }
    })
}

// What an application gives a component is drawn as text, which React escapes: no component writes HTML (SECURITY.md).
// Two write a fixed style sheet of their own as raw HTML, nothing of what they are given: ActivityHeatmap's cells,
// the 404's drawing.
const RAW_HTML = /dangerouslySetInnerHTML|\.(?:inner|outer)HTML\s*=|insertAdjacentHTML|document\.write\(/
const RAW_HTML_EXEMPT = new Set([join('src', 'components', 'ui', 'activity-heatmap.tsx'), join('src', 'components', 'ui', 'not-found.tsx')])
for (const file of filesUnder('src')) {
  if (!/\.(ts|tsx)$/.test(file) || /\.test\.(ts|tsx)$/.test(file) || file.startsWith(join('src', 'test')) || RAW_HTML_EXEMPT.has(file)) continue
  readFileSync(join(root, file), 'utf8')
    .split('\n')
    .forEach((line, index) => {
      if (!/^\s*(\/\/|\*|\/\*)/.test(line) && RAW_HTML.test(line)) problems.push(`${file}:${index + 1}: HTML written raw: draw what is given as text (SECURITY.md)`)
    })
}

// What a component says to its developer goes through devWarn (src/lib/dev.ts): once, in development only, its words
// left out of a production build. Nothing else of the package writes to the console.
const CONSOLE = /\bconsole\.(?:log|info|warn|error|debug)\(/
for (const file of filesUnder('src')) {
  if (!/\.(ts|tsx)$/.test(file) || /\.test\.(ts|tsx)$/.test(file) || file.startsWith(join('src', 'test')) || file === join('src', 'lib', 'dev.ts')) continue
  readFileSync(join(root, file), 'utf8')
    .split('\n')
    .forEach((line, index) => {
      if (!/^\s*(\/\/|\*|\/\*)/.test(line) && CONSOLE.test(line)) problems.push(`${file}:${index + 1}: the console written to: devWarn (src/lib/dev.ts)`)
    })
}

// The gallery is an application made with the package: it imports `ioiti-ui`, never the package's source.
for (const file of filesUnder(join('gallery', 'src'))) {
  const text = readFileSync(join(root, file), 'utf8')
  for (const [, , specifier] of text.matchAll(IMPORT)) {
    const target = relative(root, join(root, dirname(file), specifier))
    if (target.startsWith(`src${sep}`) || target === 'src') problems.push(`${file}: imports the package's source ("${specifier}"): import 'ioiti-ui'`)
  }
}

// The gallery's examples are what an application writes, and the code their page shows: they import the
// package's entries, React, lucide-react and the gallery's sample data; the router only for the shell's own.
// An import statement (from the start of a line), a side effect's or a dynamic import, never words in a string.
const SPECIFIER = /^\s*(?:import|export)\b[^'";]*?\bfrom\s*(['"])([^'"]+)\1|^\s*import\s*(['"])([^'"]+)\3|\bimport\(\s*(['"])([^'"]+)\5\s*\)/gm
const EXAMPLES = join('gallery', 'src', 'components')
for (const file of filesUnder(EXAMPLES)) {
  if (!file.endsWith('.tsx')) continue
  const router = file.startsWith(join(EXAMPLES, 'shell'))
  for (const match of readFileSync(join(root, file), 'utf8').matchAll(SPECIFIER)) {
    const specifier = match[2] ?? match[4] ?? match[6]
    const allowed =
      /^(ioiti-ui|ioiti-ui\/react-router|ioiti-ui\/code|ioiti-ui\/candles|ioiti-ui\/locales\/(?:en|fr)|react|react-dom|lucide-react)$/.test(specifier) ||
      /^(\.\.\/)+samples\/[\w-]+$/.test(specifier) ||
      (router && specifier === 'react-router')
    if (!allowed) problems.push(`${file}: an example imports "${specifier}": the package's entries, react, lucide-react or the samples only`)
  }
}

// The guidelines are shipped with the gallery too.
const GUIDELINES = join('design-system', 'components')
const guidelines = readdirSync(join(root, GUIDELINES)).map((name) => join(GUIDELINES, name, 'README.md'))

// So is what the guide says before its list (guide/head.md), and the block the template holds of it.
const GUIDE = [join('guide', 'head.md'), join('templates', 'app', 'AGENTS.md')]

for (const file of [...filesUnder('src'), ...filesUnder('gallery'), ...filesUnder('templates'), ...guidelines, ...GUIDE]) {
  const lines = readFileSync(join(root, file), 'utf8').split('\n')
  lines.forEach((line, index) => {
    if (ORIGIN.test(line)) problems.push(`${relative(root, join(root, file))}:${index + 1}: names ${line.match(ORIGIN)[0]}`)
  })
}

if (problems.length) {
  console.error(problems.join('\n'))
  console.error(`\ncheck-source: ${problems.length} problem${problems.length === 1 ? '' : 's'}`)
  process.exit(1)
}
console.log('check-source: imports end in .js, react-router only in its adapter, CodeMirror only in src/code, TanStack Query only in src/react-query, Lightweight Charts only in src/candles, one focus ring, hints not titles, text sizes on the scale, one recipe per role (colours, shadows, radii, curves, disabled), no HTML written raw, the console through devWarn only, examples import what an application would, no name of the original application')
