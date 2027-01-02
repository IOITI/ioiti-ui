// @vitest-environment node
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { Transition } from 'framer-motion'
import { compile } from 'tailwindcss'
import { describe, expect, it } from 'vitest'

import { motionTransitions } from '../lib/motion-tokens.js'

// The stylesheets as an application's Tailwind compiles them, from disk (a stylesheet imported in a
// test is empty).
const STYLES = fileURLToPath(new URL('.', import.meta.url))
const MODULES = resolve(STYLES, '../../node_modules')
// ioiti-ui's own stylesheets, which only add to the design.
const NEW_IMPORTS = /^@import "\.\/(accents|glass|ink|motion|type|finish)\.css";\n/gm

/** A stylesheet the compiler asks for: one of the package's, or a package's own (its `style`, else its `main`). */
function load(id: string, base: string, withoutLooks: boolean) {
  let path: string
  if (id.startsWith('.')) path = resolve(base, id)
  else {
    const parts = id.split('/')
    const name = id.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0]
    const rest = parts.slice(id.startsWith('@') ? 2 : 1)
    const manifest = JSON.parse(readFileSync(join(MODULES, name, 'package.json'), 'utf8'))
    path = join(MODULES, name, ...(rest.length ? rest : [manifest.exports?.style ?? manifest.style ?? manifest.main]))
  }
  const content = readFileSync(path, 'utf8')
  return { path, base: dirname(path), content: withoutLooks && path.endsWith('design.css') ? content.replace(NEW_IMPORTS, '') : content }
}

async function build(candidates: string[], { withoutLooks = false } = {}): Promise<string> {
  const compiler = await compile(readFileSync(join(STYLES, 'styles.css'), 'utf8'), {
    base: STYLES,
    loadStylesheet: async (id, base) => load(id, base, withoutLooks),
  })
  return compiler.build(candidates)
}

/** The blocks at the top of a stylesheet (a rule, an at-rule), each as written. */
function topLevelBlocks(css: string): string[] {
  const blocks: string[] = []
  let depth = 0
  let start = 0
  for (let at = 0; at < css.length; at++) {
    if (css[at] === '{') depth++
    else if (css[at] === '}' && --depth === 0) {
      blocks.push(css.slice(start, at + 1).trim())
      start = at + 1
    } else if (css[at] === ';' && depth === 0) start = at + 1
  }
  return blocks
}

describe('the stylesheets, as an application builds them', () => {
  it('put an accent\'s classes after the design\'s dark ones, and above them', async () => {
    const css = await build(['dark:bg-white', 'dark:hover:bg-neutral-800', 'accent:bg-brand', 'accent:hover:bg-brand-soft'])
    const at = (selector: string) => css.indexOf(selector)

    expect(css).toContain('.accent\\:bg-brand:is(:root[data-accent] *)')
    expect(at('.accent\\:bg-brand:is')).toBeGreaterThan(at('.dark\\:bg-white:is'))
    expect(at('.accent\\:hover\\:bg-brand-soft:is')).toBeGreaterThan(at('.dark\\:hover\\:bg-neutral-800:is'))
  })

  it('draw an accent\'s gradient over a filled control, and the text it takes, where the accent has one', async () => {
    const css = await build(['accent:bg-brand', 'accent:bg-(image:--brand-fill)', 'accent:text-brand-fill-foreground'])
    const rule = (selector: string) => /\{([^{}]*)\}/.exec(css.slice(css.indexOf(selector)))?.[1] ?? ''

    expect(rule('.accent\\:bg-\\(image\\:--brand-fill\\):is(:root[data-accent] *)')).toContain('background-image: var(--brand-fill)')
    // An accent without a gradient: its fill's own text.
    expect(rule('.accent\\:text-brand-fill-foreground:is(:root[data-accent] *)')).toContain('color: var(--brand-fill-foreground, var(--brand-foreground))')
  })

  it('turn a surface to glass only where the material is glass, and blur the tiles and what floats', async () => {
    const utilities = ['glass-bar', 'glass-card', 'glass-tile', 'glass-edge', 'glass-float']
    const css = await build([...utilities, 'glass:bg-black/20'])
    const rule = (selector: string) => /\{([^{}]*)\}/.exec(css.slice(css.indexOf(selector)))?.[1] ?? ''
    const glass = (utility: string) => rule(`.${utility}:is(:root[data-material="glass"] *) {`)

    for (const utility of utilities) expect(css).toContain(`.${utility}:is(:root[data-material="glass"] *)`)
    expect(glass('glass-float')).toContain('backdrop-filter: var(--glass-blur)')
    expect(glass('glass-tile')).toContain('backdrop-filter: var(--glass-tile-blur)')
    // The bars stand on the still backdrop, which a blur barely changes, and which the browser would blur again at
    // every frame of a change of page beside them.
    expect(glass('glass-bar')).not.toContain('backdrop-filter')
    expect(glass('glass-card')).not.toContain('backdrop-filter')
    expect(glass('glass-edge')).not.toContain('backdrop-filter')
    // What floats has no sheen: its text holds 4.5:1 over black or white behind it (gallery/src/tokens.test.ts).
    expect(glass('glass-float')).not.toContain('background-image')
    expect(glass('glass-card')).toContain('background-image: var(--glass-sheen)')
    // The lit edge: a ring cut out by a mask, over the border, which takes no click.
    const edge = rule('.glass-edge:is(:root[data-material="glass"] *)::before')
    expect(edge).toContain('mask-composite: exclude')
    expect(edge).toContain('pointer-events: none')
    // Each of four tiles in a row has its glow from another corner.
    for (const nth of ['4n + 2', '4n + 3', '4n + 4']) expect(rule(`.glass-tile:is(:root[data-material="glass"] *):nth-child(${nth})`)).toContain('--glass-glow-at')
    expect(css).toContain('.glass\\:bg-black\\/20:is(:root[data-material="glass"] *)')
  })

  it('turn a surface to ink where the material is sticker or print: opaque, outlined, its relief, no backdrop blur', async () => {
    const utilities = ['glass-bar', 'glass-card', 'glass-tile', 'glass-float']
    const css = await build([...utilities, 'glass-edge'])
    const rule = (selector: string) => /\{([^{}]*)\}/.exec(css.slice(css.indexOf(selector)))?.[1] ?? ''
    const INKED = ':is(:root:is([data-material="sticker"], [data-material="print"]) *)'
    const ink = (utility: string) => rule(`.${utility}${INKED} {`)

    for (const utility of utilities) {
      // Glass's branch kept, ink's added beside it: Tailwind writes every definition of a utility's name.
      expect(css, utility).toContain(`.${utility}:is(:root[data-material="glass"] *)`)
      expect(css, utility).toContain(`.${utility}${INKED}`)
      expect(ink(utility), utility).toMatch(/background-color: var\(--ink-(bar|card|float)\)/)
      expect(ink(utility), utility).not.toContain('backdrop-filter')
      expect(ink(utility), utility).not.toContain('background-image')
    }
    expect(ink('glass-bar')).toContain('box-shadow: none')
    expect(ink('glass-card')).toContain('box-shadow: var(--ink-card-shadow)')
    expect(ink('glass-tile')).toContain('box-shadow: var(--ink-tile-shadow)')
    expect(ink('glass-float')).toContain('box-shadow: var(--ink-float-shadow)')
    // No lit edge under ink.
    expect(css).not.toContain(`.glass-edge${INKED}`)
  })

  it('light the edge of what opens on glass, never its words, and close the relief under a sticker put down; print and flat draw nothing', async () => {
    const css = await build(['glass-float', 'glass-opens'])
    const glass = '.glass-opens:is(:root[data-material="glass"] *)::after'
    const sticker = '.glass-opens:is(:root[data-material="sticker"] *)'
    const branches = [...css.matchAll(/\.glass-opens[^{,]*/g)].map(([selector]) => selector.trim())
    expect(branches).toEqual([glass, sticker])

    // A ring of one pixel cut out by a mask, as a lit edge's; inside the border, for a layer that scrolls or cuts what it holds.
    const ring = rule(css, glass)
    expect(ring).toContain('background-image: var(--glass-light)')
    expect(ring).toMatch(/(?<!-)\binset: 0;/)
    expect(ring).toContain('padding: 1px')
    expect(ring).toContain('mask-composite: exclude')
    expect(ring).toContain('pointer-events: none')
    expect(ring).toContain('animation: var(--animate-gleam)')
    // Out of the layer at rest and at its end: nothing of it is seen but as it passes.
    expect(ring).toContain('background: 100% 0 / 300% 100% no-repeat')
    expect(css).toMatch(/@keyframes ioiti-gleam \{\s*to \{\s*background-position: 0 0;\s*\}\s*\}/)
    // No light where less transparency or more contrast is asked for.
    expect(css).toMatch(/@media \(prefers-reduced-transparency: reduce\), \(prefers-contrast: more\) \{\s*:root\[data-material="glass"\] \{[^}]*--glass-light: none;/)

    expect(rule(css, sticker)).toContain('animation: var(--animate-lay)')
    // From the relief of what is held over the page to its own, which its material gives it.
    expect(css).toMatch(/@keyframes ioiti-lay \{\s*from \{\s*box-shadow: var\(--ink-held-shadow\);\s*\}\s*\}/)
    // As many shadows, or the browser would change them at once, half way.
    const shadows = (name: string) => (new RegExp(`${name}:([^;]*);`).exec(css)?.[1] ?? '').split(/,(?![^(]*\))/).length
    expect(shadows('--ink-held-shadow')).toBe(3)
    expect(shadows('--ink-held-shadow')).toBe(shadows('--ink-float-shadow'))
  })

  it('put a control\'s inked classes after its accent\'s and glass\'s, and press it only where motion is allowed', async () => {
    const css = await build(['accent:shadow-[0_4px_14px_-6px_var(--brand-glow)]', 'glass:shadow-[var(--glass-glow)]', 'inked:shadow-(--ink-fill-shadow)', 'motion-safe:inked:active:[translate:var(--ink-fill-press)]', 'inked:active:shadow-(--ink-fill-pressed)'])
    const at = (selector: string) => css.indexOf(selector)

    expect(css).toContain('.inked\\:shadow-\\(--ink-fill-shadow\\):is(:root:is([data-material="sticker"], [data-material="print"]) *)')
    expect(at('.inked\\:shadow-')).toBeGreaterThan(at('.glass\\:shadow-'))
    expect(at('.glass\\:shadow-')).toBeGreaterThan(at('.accent\\:shadow-'))
    // The relief goes at a press whatever the motion; the control moves into it only where motion is allowed.
    expect(css).toContain('.inked\\:active\\:shadow-\\(--ink-fill-pressed\\):is(:root:is([data-material="sticker"], [data-material="print"]) *):active {')
    const press = css.slice(at('@media (prefers-reduced-motion: no-preference)'))
    expect(press).toContain('.motion-safe\\:inked\\:active\\:\\[translate\\:var\\(--ink-fill-press\\)\\]:not(:root[data-reduced-motion="always"] *)')
  })

  it('draw the ink\'s ground on layers fixed to the window: the grid, the accent\'s washes over it at an opacity', async () => {
    const css = await build([])
    const rule = (selector: string) => /\{([^{}]*)\}/.exec(css.slice(css.indexOf(`${selector} {`)))?.[1] ?? ''
    const ground = ':root:is([data-material="sticker"], [data-material="print"]) body'
    for (const layer of ['::before', '::after']) {
      const drawn = rule(`${ground}${layer}`)
      expect(drawn, layer).toContain('position: fixed')
      expect(drawn, layer).toContain('z-index: -1')
      expect(drawn, layer).toContain('pointer-events: none')
    }
    expect(rule(`${ground}::before`)).toContain('linear-gradient(var(--ink-grid) 1px, transparent 1px)')
    expect(rule(`${ground}::before`)).toContain('linear-gradient(90deg, var(--ink-grid) 1px, transparent 1px)')
    const washes = rule(`${ground}::after`)
    for (const wash of ['--brand-wash,', '--brand-wash-2,', '--brand-wash-3,']) expect(washes).toContain(`var(${wash} transparent)`)
    expect(washes).toContain('opacity: var(--ink-wash-opacity)')
    // No colour mixed: Tailwind would write it again unmixed for a browser without color-mix, the washes whole there.
    expect(washes).not.toContain('color-mix')
  })

  it('draw the glass backdrop on a layer fixed to the window, not on a background fixed to it', async () => {
    const css = await build([])
    const rule = (selector: string) => /\{([^{}]*)\}/.exec(css.slice(css.indexOf(`${selector} {`)))?.[1] ?? ''
    expect(rule(':root[data-material="glass"] body')).not.toContain('background-attachment')
    for (const layer of ['::before', '::after']) {
      const drawn = rule(`:root[data-material="glass"] body${layer}`)
      expect(drawn, layer).toContain('position: fixed')
      expect(drawn, layer).toContain('z-index: -1')
      expect(drawn, layer).toContain('pointer-events: none')
    }
  })

  it('take a material\'s ground past the window on a phone, its washes left where they are in it', async () => {
    const css = await build([])
    const phone = css.slice(css.indexOf('@media (width < 48rem) {\n  :root[data-material] {'))
    expect(phone).toMatch(/^@media \(width < 48rem\) \{\s*:root\[data-material\] \{\s*--ground-over: 10rem;/)
    // Safari cuts what is fixed at the window's edges unless it has a transform.
    expect(phone).toMatch(/body::before,\s*:root\[data-material\] body::after \{\s*transform: translateZ\(0\);/)
    // A layer of 100% + 2 over, its top *over* above the window's: p% of the window is p% of it, and 1 - 2p of over.
    const washes = [...css.matchAll(/at \d+% calc\((-?\d+)% ([+-]) var\(--ground-over, 0rem\) \* ([\d.]+)\)/g)]
    expect(washes).toHaveLength(6)
    for (const [wash, percent, sign, share] of washes) expect(Number(`${sign}${share}`), wash).toBeCloseTo(1 - (2 * Number(percent)) / 100, 5)
    expect(css.match(/inset: calc\(var\(--ground-over, 0rem\) \* -1\) 0;/g)).toHaveLength(4)
  })

  it('blend the backdrop\'s grain as it is painted, never at each frame something moves on the page', async () => {
    const css = await build([])
    const rule = (selector: string) => /\{([^{}]*)\}/.exec(css.slice(css.indexOf(`${selector} {`)))?.[1] ?? ''
    // A layer blended with what is under it (mix-blend-mode) is blended again at every frame of a change of page.
    expect(css).not.toContain('mix-blend-mode')
    // A list's entries, split at its commas outside parentheses.
    const layers = (value: string) => {
      const entries = ['']
      let depth = 0
      for (const character of value) {
        depth += character === '(' ? 1 : character === ')' ? -1 : 0
        if (character === ',' && depth === 0) entries.push('')
        else entries[entries.length - 1] += character
      }
      return entries.map((entry) => entry.trim())
    }
    const backdrop = layers(/--glass-backdrop:([^;]*);/.exec(rule(':root[data-material="glass"]'))?.[1] ?? '')
    expect(backdrop.length).toBeGreaterThan(1)
    expect(rule(':root[data-material="glass"] body::before')).toContain('background-image: var(--glass-backdrop)')
    // The grain over its own copy of the backdrop, opaque, laid at the grain's opacity over the backdrop: one blend
    // mode for each of its layers (a shorter list repeats), the grain's an overlay.
    const grain = rule(':root[data-material="glass"] body::after')
    expect(grain).toContain('background-color: var(--glass-base)')
    expect(grain).toContain('background-image: -webkit-image-set(url("./grain-overlay.png") 2x), var(--glass-backdrop)')
    expect(layers(/background-blend-mode:([^;]*);/.exec(grain)?.[1] ?? '')).toEqual(['overlay', ...backdrop.map(() => 'normal')])
    expect(grain).toContain('opacity: var(--glass-grain-opacity)')
  })

  it('keep every block of the design as it was, its base layer whole: the accents, the materials and motion only add', async () => {
    const candidates = ['bg-surface', 'dark:bg-surface/25', 'text-foreground', 'glass-card', 'accent:bg-brand', 'animate-spin']
    const withLooks = topLevelBlocks(await build(candidates))
    const without = topLevelBlocks(await build(candidates, { withoutLooks: true }))
    const base = (blocks: string[]) => blocks.find((block) => block.startsWith('@layer base'))
    // The utilities and the theme's variables are each application's own (the motion's curves are in the theme).
    const design = (blocks: string[]) => blocks.filter((block) => !block.startsWith('@layer utilities') && !block.startsWith('@layer theme'))

    expect(base(withLooks)).toBe(base(without))
    // Every block of the design, in the same order.
    expect(design(withLooks).filter((block) => without.includes(block))).toEqual(design(without))
    const added = design(withLooks).filter((block) => !without.includes(block))
    expect(added.length).toBeGreaterThan(0)
    for (const block of added) {
      expect(block, block.slice(0, 80)).toMatch(
        /^(:root\[data-(accent|material|reduced-motion)=|:root:is\(\[data-material=|@supports not \(\(backdrop-filter|@media \(prefers-reduced-(transparency|motion)|@media \(prefers-contrast: more\)|@keyframes ioiti-|\[data-table-frame|tr:is\(\[data-arrived\]|tr\[data-(arrived|lit)\]|\[data-(arrived|landed|lit)\]:not\(tr|\[data-played\]( > \*|::after) \{|\[data-leaving\]|::view-transition|:root\[data-page-way\]::view-transition|:root\[data-page-scroll\](:not\(\[data-look-change\]\)::view-transition| \{\s*scroll-padding-block:)|\[data-over\] \{\s*--page-foot: 0px;\s*\}$|@media \(width < 48rem\) \{\s*:root\[data-material\]|:root:active-view-transition:not\(\[data-look-change\]\) \[data-opening\]|h1\[data-opening\]|:root(:not\()?\[data-look-change\]|code,\s*kbd,\s*samp,\s*pre,\s*\.font-mono|::selection|:root\[data-accent\] ::selection|:root ::-webkit-scrollbar-(track|corner)|\[data-more(~="moved")?\]|(\.dark |:root |:root:is\(\[data-material="sticker"\], \[data-material="print"\]\) )?\[data-first-stays\] > table|:root \.focus-ring:not\(:focus-visible\) \{\s*outline-color: var\(--focus-ring\);\s*\}$|@layer components \{\s*:focus-visible:not\(\[tabindex="-1"\]\) \{\s*animation: var\(--animate-settle\);\s*\}\s*\}$|@supports \(-moz-appearance|\.np404-glass)/,
      )
    }
  })
})

/** A transition's curve, as the stylesheets write it. */
function curve(transition: Transition): string {
  const ease = 'ease' in transition ? transition.ease : undefined
  return `cubic-bezier(${Array.isArray(ease) ? ease.join(', ') : ''})`
}

/** A transition's length, as the stylesheets write it. */
function length(transition: Transition): string {
  const seconds = 'duration' in transition ? transition.duration : undefined
  return `${Math.round((seconds ?? 0) * 1000)}ms`
}

/** The declarations of the rule a stylesheet writes for a selector. */
function rule(css: string, selector: string): string {
  const at = css.indexOf(`${selector} {`)
  return at < 0 ? '' : (/\{([^{}]*)\}/.exec(css.slice(at))?.[1] ?? '')
}

describe('the motion, as an application builds it', () => {
  it('moves with the curves framer-motion moves with, every transition-* class too', async () => {
    const css = await build(['ease-soft', 'transition-colors'])

    expect(css).toContain(`--ease-soft: ${curve(motionTransitions.easeSoft)};`)
    expect(css).toContain(`--ease-fast: ${curve(motionTransitions.easeFast)};`)
    expect(css).toContain(`--ease-exit: ${curve(motionTransitions.easeExit)};`)
    expect(css).toContain(`--default-transition-timing-function: ${curve(motionTransitions.easeFast)};`)
    // Their length stays Tailwind's.
    expect(css).toContain('--default-transition-duration: 150ms;')
    expect(css).toContain(`--animate-reveal: ioiti-reveal 200ms ${curve(motionTransitions.easeSoft)} backwards;`)
  })

  it('leaves nothing of a reveal once it has run: what arrived is no layer of its own, nor the root of a backdrop', async () => {
    const css = await build(['animate-reveal'])

    expect(rule(css, '.animate-reveal')).toContain('animation: var(--animate-reveal)')
    // Kept to its end (both, forwards), an animation of opacity stays in effect: a block it revealed held a
    // layer opened in it without a portal (as LookPicker's choices were) under the blocks after it, its glass
    // blurring nothing of them.
    expect(css).toMatch(/--animate-reveal: ioiti-reveal [^;]* backwards;/)
    expect(css).not.toMatch(/--animate-reveal:[^;]*\b(both|forwards)\b/)
  })

  it('brings a row in as it brings content in, and beats once: nothing is left of either once it has run', async () => {
    const css = await build(['animate-beat'])

    expect(css).toContain(`--animate-arrive: ioiti-arrive ${length(motionTransitions.easeSoft)} ${curve(motionTransitions.easeSoft)} backwards;`)
    expect(css).toContain(`--animate-beat: ioiti-beat 700ms ${curve(motionTransitions.easeSoft)};`)
    // Kept to its end, an arrival would leave each row a layer of its own, as a reveal did.
    expect(css).not.toMatch(/--animate-(arrive|beat):[^;]*\b(both|forwards|infinite)\b/)
    expect(rule(css, '.animate-beat')).toContain('animation: var(--animate-beat)')
  })

  it('closes the focus ring on what takes the focus: the design draws it, and any animation of the element\'s own wins', async () => {
    const css = await build(['animate-reveal'])

    expect(css).toContain(`--animate-settle: ioiti-settle ${length(motionTransitions.easeFast)} ${curve(motionTransitions.easeFast)};`)
    // It comes from further away and has no end written: the ring's own place, which design.css alone gives.
    expect(css).toMatch(/@keyframes ioiti-settle \{\s*from \{\s*outline-offset: 9px;\s*\}\s*\}/)
    // Under every utility (an animate-* class), and under the marks above, which are in no layer.
    const layers = topLevelBlocks(css).filter((block) => block.startsWith('@layer components'))
    expect(layers.filter((block) => block.includes('--animate-settle'))).toHaveLength(1)
    // Of its own colour from the start: an element that fades its colours would close a ring of its text's.
    expect(rule(css, ':root .focus-ring:not(:focus-visible)')).toContain('outline-color: var(--focus-ring)')
    expect(css).toMatch(/@layer theme, base, components, utilities;/)
  })

  it('draws what a look does as a layer opens once, beside its movement: a light, a relief in the time of the sticker\'s', async () => {
    const css = await build([])

    expect(css).toContain('--animate-gleam: ioiti-gleam 720ms linear 90ms;')
    expect(css).toContain(`--animate-lay: ioiti-lay ${length(motionTransitions.easeSoft)} ${curve(motionTransitions.easeSoft)};`)
  })

  it('marks what changed by itself in the accent, the ink where there is none, and fades to the ground it had', async () => {
    const css = await build([])

    expect(css).toContain('--live-mark: var(--brand, var(--foreground));')
    expect(rule(css, 'tr[data-arrived]')).toContain('animation: var(--animate-arrive), ioiti-mark-ground 2400ms linear')
    expect(rule(css, 'tr:is([data-arrived], [data-landed]) > :first-child::before, [data-arrived]:not(tr)::before')).toContain('animation: ioiti-mark-ground 2400ms linear, ioiti-mark-bar 2400ms linear')
    // The ground and the bar have no end written: they fade to the row's own, hovered or chosen meanwhile.
    expect(css).toMatch(/@keyframes ioiti-mark-ground \{\s*0%, 45% \{\s*background-color: var\(--surface-hover\);\s*\}\s*\}/)
    expect(css).toMatch(/@keyframes ioiti-mark-bar \{\s*0%, 45% \{\s*border-left-color: var\(--live-mark\);\s*\}\s*\}/)
    // Around the one box a part holds, where it only holds it (land.ts): the corners are that box's.
    expect(rule(css, '[data-landed]:not(tr, [data-landed="inner"]), [data-landed="inner"]:not(tr) > :only-child')).toContain('animation: ioiti-mark-outline 2400ms linear')
    // An outline fades in its place: its end is written, or it would shrink away.
    expect(css).toMatch(/@keyframes ioiti-mark-outline \{[^@]*100% \{[^}]*transparent/)
  })

  it('gives a mark its room beside a table without moving it: what its frame takes from its margin, it pads', async () => {
    const css = await build([])
    const room = rule(css, '[data-table-frame~="flush"]:has(> table > tbody[data-live], > table > tbody > :is([data-landed], [data-moment]))')
    expect(room).toContain('margin-inline: calc(-1 * var(--mark-reach))')
    expect(room).toContain('padding-inline: var(--mark-reach)')
    // A frame that scrolls down on purpose (maxHeight) goes on.
    expect(rule(css, '[data-table-frame]:not([data-table-frame~="capped"]):has(> table > tbody[data-live])')).toContain('overflow-y: hidden')
  })

  it('lets a row that leaves fade out as anything that leaves', async () => {
    const css = await build([])
    expect(rule(css, '[data-leaving]')).toContain(`animation: ioiti-fade-out ${length(motionTransitions.easeExit)} var(--ease-exit) both`)
  })

  it('is reduced where the system asks or IoitiProvider says so: motion-safe: and motion-reduce: follow both', async () => {
    const css = await build(['motion-reduce:animate-none', 'motion-safe:active:scale-95'])

    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.motion-reduce\\:animate-none:not\(:root\[data-reduced-motion="never"\] \*\)/)
    expect(css).toContain('.motion-reduce\\:animate-none:is(:root[data-reduced-motion="always"] *)')
    expect(css).toMatch(/@media \(prefers-reduced-motion: no-preference\) \{\s*\.motion-safe\\:active\\:scale-95:not\(:root\[data-reduced-motion="always"\] \*\):active/)
    expect(css).toContain('.motion-safe\\:active\\:scale-95:is(:root[data-reduced-motion="never"] *):active')
  })

  it('changes a page in one cross-fade, the page left first, the new one rising, the shell and the layers live', async () => {
    const css = await build([])

    expect(rule(css, '::view-transition-old(.ioiti-page)')).toContain(`${length(motionTransitions.easeExit)} var(--ease-exit) both ioiti-fade-out`)
    expect(rule(css, '::view-transition-new(.ioiti-page)')).toContain('var(--ease-soft) both ioiti-rise-in')
    // Each picture rests as its animation starts, the page left shown and the new one hidden: WebKit draws them
    // so until their animations reach the screen, and two shown pages stood over each other meanwhile.
    expect(rule(css, '::view-transition-new(.ioiti-page)')).toContain('opacity: 0')
    expect(rule(css, '::view-transition-old(.ioiti-page)')).not.toContain('opacity')
    // Hidden at rest, the new page is shown by its animation's end, kept to the end of the transition.
    expect(css).toMatch(/@keyframes ioiti-rise-in \{[^@]*to \{\s*opacity: 1;/)
    expect(css).toMatch(/@keyframes ioiti-fade-in \{[^@]*to \{\s*opacity: 1;/)
    // A page that comes from its side moves its blocks itself: its picture only fades.
    expect(rule(css, ':root[data-page-way]::view-transition-new(.ioiti-page)')).toContain('animation-name: ioiti-fade-in')
    expect(rule(css, '::view-transition')).toContain('pointer-events: none')
    expect(rule(css, ':root:not([data-look-change])::view-transition-old(root)')).toContain('display: none')
    expect(rule(css, ':root:not([data-look-change])::view-transition-old(.ioiti-layer)')).toContain('display: none')
    expect(rule(css, ':root:not([data-look-change])::view-transition-new(.ioiti-layer)')).toContain('animation: none')
  })

  it('names a layer over the page while a transition plays only: at rest, the blur in it has the page to blur', async () => {
    const css = await build(['over-page'])

    const named = rule(css, '.over-page:is(:root:active-view-transition:not([data-look-change]) *)')
    expect(named).toContain('view-transition-name: match-element')
    expect(named).toContain('view-transition-class: ioiti-layer')
    // Nothing outside a transition: a name would make the layer the root of its glass's backdrop.
    expect(css).not.toMatch(/\.over-page\s*\{/)
  })

  it('names what opens a page, and that page\'s title, while it changes only: one picture goes from one to the other', async () => {
    const css = await build([])

    expect(rule(css, ':root:active-view-transition:not([data-look-change]) [data-opening]')).toContain('view-transition-name: ioiti-title')
    expect(css.match(/view-transition-name: ioiti-title/g)).toHaveLength(1)
    // As wide as its words for that moment, or they would be drawn at another size on their way.
    expect(rule(css, 'h1[data-opening]')).toContain('width: fit-content')
    expect(rule(css, '::view-transition-group(ioiti-title)')).toContain(`animation-duration: ${length(motionTransitions.easeSoft)}`)
    // Hidden at rest, held shown by its animation: WebKit draws a picture before its animation has reached the screen.
    const pair = rule(css, '::view-transition-image-pair(ioiti-title)')
    expect(pair).toContain('opacity: 0')
    expect(pair).toContain(`${length(motionTransitions.easeSoft)} linear both ioiti-shown`)
    // The title's picture alone where both are there; the row's leaves as its page does where the title says something else.
    expect(rule(css, '::view-transition-old(ioiti-title)')).toContain('display: none')
    expect(rule(css, '::view-transition-old(ioiti-title):only-child')).toContain(`${length(motionTransitions.easeExit)} var(--ease-exit) both ioiti-fade-out`)
    expect(rule(css, '::view-transition-new(ioiti-title):only-child')).toContain('var(--ease-soft) both ioiti-fade-in')
  })

  it('changes a look in one cross-fade of the whole page, the components\' own transitions held still meanwhile', async () => {
    const css = await build([])

    expect(rule(css, ':root[data-look-change] *, :root[data-look-change] ::before, :root[data-look-change] ::after')).toContain('transition: none !important')
    expect(rule(css, ':root[data-look-change]::view-transition-old(*), :root[data-look-change]::view-transition-new(*)')).toContain('animation-duration: 260ms')
  })

  it('lets a page arrive without rising where motion is reduced', async () => {
    const css = await build([])

    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\) \{[^@]*:root:not\(\[data-reduced-motion="never"\]\)::view-transition-new\(\.ioiti-page\) \{\s*animation-name: ioiti-fade-in;/,
    )
    expect(rule(css, ':root[data-reduced-motion="always"]::view-transition-new(.ioiti-page)')).toContain('animation-name: ioiti-fade-in')
  })

  it('stops the loops where motion is reduced', async () => {
    const css = await build(['animate-spin', 'animate-pulse'])

    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*:root:not\(\[data-reduced-motion="never"\]\) \{[^}]*--animate-spin: none;/)
    expect(css).toMatch(/:root\[data-reduced-motion="always"\] \{[^}]*--animate-pulse: none;/)
  })

  it('stops a beat, leaves the focus ring in its place, draws no light nor relief that moves, and lets a row only fade in where motion is reduced, whoever asks for it', async () => {
    const css = await build([])
    const asked = /@media \(prefers-reduced-motion: reduce\) \{\s*:root:not\(\[data-reduced-motion="never"\]\) \{([^}]*)\}/.exec(css)?.[1] ?? ''
    for (const reduced of [asked, rule(css, ':root[data-reduced-motion="always"]')]) {
      expect(reduced).toContain('--animate-beat: none;')
      expect(reduced).toContain('--animate-settle: none;')
      expect(reduced).toContain('--animate-gleam: none;')
      expect(reduced).toContain('--animate-lay: none;')
      expect(reduced).toMatch(/--animate-arrive: ioiti-reveal [^;]* backwards;/)
    }
  })
})
