/**
 * The design's colour tokens, read from its stylesheets as the browser reads them, and what they
 * make together: a colour over another (a translucent border over its surface, glass over the
 * backdrop, a wash over the ink's paper), the contrast of a text on a surface (WCAG 2), for every look:
 * a theme, an accent and a material. Pure functions: the Colours page and the contrast test share them.
 */

/** A colour: sRGB channels from 0 to 1, and its opacity. */
export interface Rgba {
  r: number
  g: number
  b: number
  a: number
}

function channel(text: string, scale: number): number {
  return text.endsWith('%') ? Number.parseFloat(text) / 100 : Number.parseFloat(text) / scale
}

function encode(linear: number): number {
  const value = linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055
  return Math.min(1, Math.max(0, value))
}

/** OKLCH (lightness 0–1, chroma, hue in degrees) to sRGB, as CSS defines it. */
function oklch(lightness: number, chroma: number, hue: number): Omit<Rgba, 'a'> {
  const angle = (hue * Math.PI) / 180
  const a = chroma * Math.cos(angle)
  const b = chroma * Math.sin(angle)
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3
  return {
    r: encode(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    g: encode(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    b: encode(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  }
}

/** A colour as the stylesheets write them (`#fafafa`, `rgba(10, 10, 10, 0.05)`, `oklch(0.92 0.004 286 / 10%)`); null otherwise. */
export function parseColor(value: string): Rgba | null {
  const text = value.trim().toLowerCase()
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(text)
  if (hex) {
    const digits = hex[1].length === 3 ? [...hex[1]].map((digit) => digit + digit).join('') : hex[1]
    const [r, g, b] = [0, 2, 4].map((at) => Number.parseInt(digits.slice(at, at + 2), 16) / 255)
    return { r, g, b, a: 1 }
  }
  const rgb = /^rgba?\(([^)]+)\)$/.exec(text)
  if (rgb) {
    const parts = rgb[1].split(/[\s,/]+/).filter(Boolean)
    return { r: channel(parts[0], 255), g: channel(parts[1], 255), b: channel(parts[2], 255), a: parts[3] ? channel(parts[3], 1) : 1 }
  }
  const ok = /^oklch\(([^)]+)\)$/.exec(text)
  if (ok) {
    const [color, alpha] = ok[1].split('/')
    const [lightness, chroma, hue] = color.trim().split(/\s+/)
    return { ...oklch(channel(lightness, 1), Number.parseFloat(chroma), Number.parseFloat(hue)), a: alpha ? channel(alpha.trim(), 1) : 1 }
  }
  return null
}

/** A translucent colour over an opaque one, as the browser paints it. */
export function over(top: Rgba, bottom: Rgba): Rgba {
  const mix = (front: number, back: number) => front * top.a + back * (1 - top.a)
  return { r: mix(top.r, bottom.r), g: mix(top.g, bottom.g), b: mix(top.b, bottom.b), a: 1 }
}

function luminance({ r, g, b }: Rgba): number {
  const linear = (value: number) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

/** WCAG 2's contrast ratio of a text on a surface, from 1 to 21. Small text needs 4.5. */
export function contrast(text: Rgba, surface: Rgba): number {
  const [light, dark] = [luminance(over(text, surface)), luminance(surface)].sort((first, second) => second - first)
  return (light + 0.05) / (dark + 0.05)
}

/** `#rrggbb` of an opaque colour. */
export function toHex({ r, g, b }: Rgba): string {
  return `#${[r, g, b].map((value) => Math.round(value * 255).toString(16).padStart(2, '0')).join('')}`
}

interface Rule {
  /** What precedes its block, after the last statement (`@import …;`). */
  selector: string
  body: string
}

/**
 * The blocks of a stylesheet at its top level, in order. What sits inside an at-rule (`@media`,
 * `@supports`, `@theme`, `@utility`, `@layer`) applies under a condition, or is no token: left out.
 */
function rulesOf(css: string): Rule[] {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const rules: Rule[] = []
  let depth = 0
  let start = 0
  let open = 0
  for (let at = 0; at < text.length; at++) {
    if (text[at] === '{') {
      if (depth === 0) open = at
      depth++
    } else if (text[at] === '}') {
      depth--
      if (depth === 0) {
        const head = text.slice(start, open)
        rules.push({ selector: head.slice(head.lastIndexOf(';') + 1).trim(), body: text.slice(open + 1, at) })
        start = at + 1
      }
    }
  }
  return rules
}

/** What a stylesheet sets inside its at-rules that start so (`@media (prefers-reduced-transparency`), as a stylesheet. */
export function inside(css: string, prelude: string): string {
  return rulesOf(css)
    .filter((rule) => rule.selector.startsWith(prelude))
    .map((rule) => rule.body)
    .join('\n')
}

/** The custom properties a stylesheet sets in its top-level blocks of exactly this selector, in order. */
export function tokensOf(css: string, selector: string): Record<string, string> {
  const tokens: Record<string, string> = {}
  for (const rule of rulesOf(css)) {
    if (rule.selector !== selector) continue
    for (const declaration of rule.body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) tokens[declaration[1]] = declaration[2].trim()
  }
  return tokens
}

export type ThemeName = 'light' | 'dark'

/**
 * The tokens of a theme as a page gets them, from the stylesheets in the order they are imported
 * (tokens.css, theme.css, design.css): a later one sets a token again and wins. The dark theme
 * keeps what only `:root` sets (radius, fonts).
 */
export function themeTokens(sheets: string[], theme: ThemeName): Record<string, string> {
  const merged: Record<string, string> = {}
  for (const sheet of sheets) Object.assign(merged, tokensOf(sheet, ':root'))
  if (theme === 'light') for (const sheet of sheets) Object.assign(merged, tokensOf(sheet, ':root:not(.dark)'))
  else for (const sheet of sheets) Object.assign(merged, tokensOf(sheet, '.dark'))
  return merged
}

/** A theme, an accent and a material: what a page shows. */
export interface Look {
  theme: ThemeName
  accent: string
  material: string
}

/** The selectors of an accent's or a material's blocks: what both themes share, then the theme's own. */
export function lookSelectors(name: 'accent' | 'material', value: string, theme: ThemeName): string[] {
  const root = `:root[data-${name}="${value}"]`
  return [root, theme === 'dark' ? `${root}.dark` : `${root}:not(.dark)`]
}

/**
 * The tokens of a look: its theme's, then its accent's and its material's blocks, which are more
 * specific than the design's (accents.css, glass.css). Neutral and flat have none.
 */
export function lookTokens(sheets: string[], { theme, accent, material }: Look): Record<string, string> {
  const merged = themeTokens(sheets, theme)
  const chosen = [accent === 'neutral' ? [] : lookSelectors('accent', accent, theme), material === 'flat' ? [] : lookSelectors('material', material, theme)]
  for (const selector of chosen.flat()) for (const sheet of sheets) Object.assign(merged, tokensOf(sheet, selector))
  return merged
}

function evaluate(tokens: Record<string, string>, text: string, seen: string[]): string | undefined {
  const reference = /^var\(\s*(--[\w-]+)\s*(?:,\s*([\s\S]+))?\)$/.exec(text.trim())
  if (!reference) return text.trim()
  const [, other, fallback] = reference
  if (tokens[other] !== undefined && !seen.includes(other)) return evaluate(tokens, tokens[other], [...seen, other])
  return fallback === undefined ? undefined : evaluate(tokens, fallback, seen)
}

/** A token's value with a `var(--other)` followed, as the browser does: its fallback where the other is unset. */
export function valueOf(tokens: Record<string, string>, name: string): string | undefined {
  return tokens[name] === undefined ? undefined : evaluate(tokens, tokens[name], [name])
}

/** A token's colour, its references followed; null when it is no colour. */
export function colourOf(tokens: Record<string, string>, name: string): Rgba | null {
  return parseColor(valueOf(tokens, name) ?? '')
}

/** What a list holds at its top level, split at its commas (not those inside a function's parentheses). */
function items(list: string): string[] {
  const found: string[] = []
  let depth = 0
  let start = 0
  for (let at = 0; at < list.length; at++) {
    if (list[at] === '(') depth++
    else if (list[at] === ')') depth--
    else if (list[at] === ',' && depth === 0) {
      found.push(list.slice(start, at).trim())
      start = at + 1
    }
  }
  return [...found, list.slice(start).trim()]
}

/**
 * Every colour a `linear-gradient()` of opaque stops shows: its stops, and nine points between each
 * two, mixed in sRGB as the browser mixes them when the gradient names no colour space (a mix can be
 * darker than both its ends). Where a stop stands changes where its colours are, not which: left out.
 * Empty for anything else.
 */
export function gradientColours(value: string | undefined): Rgba[] {
  const inner = /^linear-gradient\(([\s\S]+)\)$/.exec(value?.trim() ?? '')?.[1]
  if (!inner) return []
  // An angle or a direction is no colour.
  const stops = items(inner).flatMap((item) => {
    const colour = parseColor(item.replace(/(\s+-?[\d.]+%)+$/, ''))
    return colour ? [colour] : []
  })
  return stops.flatMap((stop, index) => {
    const next = stops[index + 1]
    if (!next) return [stop]
    const mix = (t: number) => ({ r: stop.r + (next.r - stop.r) * t, g: stop.g + (next.g - stop.g) * t, b: stop.b + (next.b - stop.b) * t, a: 1 })
    return [stop, ...Array.from({ length: 9 }, (_, step) => mix((step + 1) / 10))]
  })
}

/**
 * The grains (src/styles/grain-*.png, from scripts/grains.mjs): a tile of noise, each pixel clear or a
 * speck of one colour at the grain's strength. Each is read as its speck: that colour at that alpha, of
 * 255 (the tests hold each to its file).
 */
export const GRAINS: Record<string, Rgba> = {
  'grain-white.png': { r: 1, g: 1, b: 1, a: 13 / 255 },
  'grain-black.png': { r: 0, g: 0, b: 0, a: 10 / 255 },
}

/** The grain a look lays over its fill and its backdrop (--brand-grain), as its speck; none where it has none. */
export function grainOf(tokens: Record<string, string>): Rgba | undefined {
  const file = /url\(["']?(?:[^"')]*\/)?([^/"')]+)["']?\)/.exec(tokens['--brand-grain'] ?? '')?.[1]
  if (file === undefined) return undefined
  if (!GRAINS[file]) throw new Error(`${file}: a grain the contrast tests do not know (GRAINS)`)
  return GRAINS[file]
}

/** Colours under a grain: each as it is, and under the grain's speck. */
function grained(colours: Rgba[], speck: Rgba | undefined): Rgba[] {
  return speck ? colours.flatMap((colour) => [colour, over(speck, colour)]) : colours
}

/**
 * The glass backdrop's grain (src/styles/grain-overlay.png): opaque, every pixel black or white, laid over
 * the backdrop as an overlay at --glass-grain-opacity (glass.css). Read as its two specks.
 */
export const OVERLAY_GRAIN = { file: 'grain-overlay.png', greys: [0, 1] }

/** A speck blended over a colour as CSS's `overlay` blends it, at an opacity: per channel, in sRGB. */
export function overlay(speck: number, under: Rgba, opacity: number): Rgba {
  const blend = (back: number) => (back <= 0.5 ? 2 * back * speck : 1 - 2 * (1 - back) * (1 - speck))
  const mix = (back: number) => opacity * blend(back) + (1 - opacity) * back
  return { r: mix(under.r), g: mix(under.g), b: mix(under.b), a: 1 }
}

/** Colours under the backdrop's grain: each as it is, under its black speck, and under its white one. */
function overlaid(colours: Rgba[], opacity: number | undefined): Rgba[] {
  if (!opacity) return colours
  return colours.flatMap((colour) => [colour, ...OVERLAY_GRAIN.greys.map((grey) => overlay(grey, colour, opacity))])
}

/** The surfaces text is read on, and the text colours the design promises 4.5:1 on all of them. */
export const SURFACES = ['--background', '--bg', '--surface', '--surface-raised', '--surface-hover']
export const TEXTS = [
  '--foreground',
  '--text-primary',
  '--text-secondary',
  '--muted-foreground',
  '--text-muted',
  '--text-subtle',
  '--positive',
  '--negative',
  '--warning',
  '--info',
]

/**
 * The code colours (CodeBlock), and the surfaces it draws them on: its own, solid in every look, and the
 * colour of a line marked. Not with the other texts: they are not promised on the raised surfaces or on glass.
 */
export const CODE_TEXTS = [
  '--code-keyword',
  '--code-string',
  '--code-number',
  '--code-comment',
  '--code-function',
  '--code-namespace',
  '--code-type',
  '--code-builtin',
  '--code-operator',
]
export const CODE_SURFACES = ['--surface', '--surface-hover']

export interface Pair {
  text: string
  surface: string
  ratio: number
}

/** Every text colour on every surface of a theme, with its contrast. */
export function contrastPairs(tokens: Record<string, string>): Pair[] {
  const pairs: Pair[] = []
  for (const text of TEXTS) {
    const textColour = colourOf(tokens, text)
    if (!textColour) continue
    for (const surface of SURFACES) {
      const surfaceColour = colourOf(tokens, surface)
      if (surfaceColour) pairs.push({ text, surface, ratio: contrast(textColour, surfaceColour) })
    }
  }
  return pairs
}

/** A pair of a look, and what it must reach: 4.5:1 for text, 3:1 for a mark (a fill that says a state, the focus ring). */
export interface LookPair extends Pair {
  minimum: number
}

/** The glass surfaces, from the most opaque. What floats has no sheen (glass.css): the others have it. */
export const GLASS_SURFACES = ['--glass-float', '--glass-frost', '--glass-bar', '--glass-card']

/** The grey of a menu, and its text: what must hold 4.5:1 on what floats whatever is behind it. */
export const FLOAT_TEXTS = ['--foreground', '--muted-foreground']

/**
 * What floats, over a solid colour (no backdrop shows through, nor wash, nor grain): over black in light
 * and white in dark, the colours that take its text furthest from 4.5:1.
 */
export function floatOver(tokens: Record<string, string>, look: Look): Rgba | null {
  const float = colourOf(tokens, '--glass-float')
  if (!float) return null
  return over(float, look.theme === 'dark' ? { r: 1, g: 1, b: 1, a: 1 } : { r: 0, g: 0, b: 0, a: 1 })
}

/** The ink materials (ink.css): opaque surfaces outlined in ink, on graph paper. */
export const INK_MATERIALS = ['sticker', 'print']

/** An ink material's own surfaces, each opaque: the bars, a card or a tile, what floats. */
export const INK_SURFACES = ['--ink-bar', '--ink-card', '--ink-float']

/**
 * The ground of an ink material and its surfaces: the paper, a line of its grid over it, and the strongest point of
 * each of the accent's washes over both, at the material's opacity (--ink-wash-opacity), as ink.css paints them (no
 * wash where the accent gives none: neutral is plain paper); each surface as it is.
 */
function inkSurfaces(tokens: Record<string, string>): Record<string, Rgba[]> {
  const surfaces: Record<string, Rgba[]> = {}
  const paper = colourOf(tokens, '--ink-paper')
  if (!paper) return surfaces
  const grid = colourOf(tokens, '--ink-grid')
  const strength = Number.parseFloat(valueOf(tokens, '--ink-wash-opacity') ?? '1')
  const grounds = grid ? [paper, over(grid, paper)] : [paper]
  const washes = ['--brand-wash', '--brand-wash-2', '--brand-wash-3'].flatMap((name) => {
    const colour = colourOf(tokens, name)
    return colour ? [{ ...colour, a: colour.a * strength }] : []
  })
  surfaces.backdrop = grounds.flatMap((ground) => [ground, ...washes.map((wash) => over(wash, ground))])
  for (const name of INK_SURFACES) {
    const colour = colourOf(tokens, name)
    if (colour) surfaces[name] = [colour]
  }
  return surfaces
}

/**
 * What text and marks are read on in a look, each surface as the colours it can show. An opaque
 * surface is one colour. Glass shows the backdrop through it: the page's base, and the strongest point
 * of each wash over it (the accent's in place of each it gives, as glass.css paints them), under the
 * accent's grain where it has one, and each speck of the backdrop's own; a dialog its scrim too. Text set straight on the page is read on the
 * backdrop itself. An ink material's surfaces are opaque, on its paper (inkSurfaces).
 */
export function lookSurfaces(tokens: Record<string, string>, look: Look): Record<string, Rgba[]> {
  const surfaces: Record<string, Rgba[]> = {}
  for (const name of SURFACES) {
    const colour = colourOf(tokens, name)
    if (colour) surfaces[name] = [colour]
  }
  if (INK_MATERIALS.includes(look.material)) return { ...surfaces, ...inkSurfaces(tokens) }
  if (look.material !== 'glass') return surfaces
  const base = colourOf(tokens, '--glass-base')
  if (!base) return surfaces
  const washes = [
    ['--brand-wash', '--glass-tint-1'],
    ['--brand-wash-2', '--glass-tint-2'],
    ['--brand-wash-3', '--glass-tint-3'],
  ].flatMap(([accent, glass]) => {
    const colour = colourOf(tokens, accent) ?? colourOf(tokens, glass)
    return colour ? [over(colour, base)] : []
  })
  const opacity = Number.parseFloat(valueOf(tokens, '--glass-grain-opacity') ?? '')
  const backdrop = overlaid(grained([base, ...washes], grainOf(tokens)), Number.isNaN(opacity) ? undefined : opacity)
  surfaces.backdrop = backdrop
  // Each surface as it is, and where its light and its reflection are strongest; what floats has neither.
  // A tile, where its glow is strongest too, alone and over its light or its reflection, in the same
  // corner as either on one tile or another. A light tile's own light only lightens it, under dark text.
  const colours = (names: string[]) =>
    names.flatMap((name) => {
      const colour = colourOf(tokens, name)
      return colour ? [colour] : []
    })
  const lights = colours(['--glass-shine', '--glass-reflection'])
  const glow = colourOf(tokens, '--glass-tile-glow')
  for (const name of GLASS_SURFACES) {
    const colour = colourOf(tokens, name)
    if (!colour) continue
    surfaces[name] = backdrop.flatMap((under) => {
      const surface = over(colour, under)
      if (name === '--glass-float') return [surface]
      const lit = [surface, ...lights.map((light) => over(light, surface))]
      return name === '--glass-frost' && glow ? [...lit, ...lit.map((shown) => over(glow, shown))] : lit
    })
  }
  // A box nested in a panel: its tint over every colour of the panel.
  const raised = colourOf(tokens, '--glass-raised')
  if (raised && surfaces['--glass-card']) surfaces['--glass-raised on --glass-card'] = surfaces['--glass-card'].map((under) => over(raised, under))
  // A dialog: what floats, over its scrim, over the page.
  const float = colourOf(tokens, '--glass-float')
  const scrim = colourOf(tokens, '--glass-scrim')
  if (float && scrim) surfaces['--glass-float on --glass-scrim'] = backdrop.map((under) => over(float, over(scrim, under)))
  return surfaces
}

/**
 * Every pair a look must hold, at its worst over the colours a surface can show: each text colour (the
 * accent's too) on each surface; with an accent, its text on the tint of a chosen item over each
 * surface, the text on its fill (on every point of its gradient too, under its grain), and its fill
 * against each surface; the focus ring against each. The gradient is no mark: not held against them.
 */
export function lookPairs(tokens: Record<string, string>, look: Look): LookPair[] {
  const surfaces = Object.entries(lookSurfaces(tokens, look))
  const pairs: LookPair[] = []
  const worst = (colour: Rgba, under: Rgba[]) => Math.min(...under.map((surface) => contrast(colour, surface)))
  const add = (text: string, minimum: number, on: [string, Rgba[]][] = surfaces) => {
    const colour = colourOf(tokens, text)
    if (colour) for (const [surface, under] of on) pairs.push({ text, surface, ratio: worst(colour, under), minimum })
  }
  for (const text of look.accent === 'neutral' ? TEXTS : [...TEXTS, '--brand-text']) add(text, 4.5)
  const code = surfaces.filter(([surface]) => CODE_SURFACES.includes(surface))
  for (const text of CODE_TEXTS) add(text, 4.5, code)
  add('--focus-ring', 3)
  if (look.accent === 'neutral') return pairs
  add('--brand', 3)
  const soft = colourOf(tokens, '--brand-soft')
  if (soft) add('--brand-text', 4.5, surfaces.map(([surface, under]) => [`--brand-soft on ${surface}`, under.map((colour) => over(soft, colour))]))
  const fill = colourOf(tokens, '--brand')
  if (fill) add('--brand-foreground', 4.5, [['--brand', [fill]]])
  const gradient = gradientColours(valueOf(tokens, '--brand-gradient'))
  if (gradient.length) {
    const text = tokens['--brand-fill-foreground'] === undefined ? '--brand-foreground' : '--brand-fill-foreground'
    add(text, 4.5, [['--brand-gradient', grained(gradient, grainOf(tokens))]])
  }
  return pairs
}
