import { readdirSync, readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'

import { ACCENTS, MATERIALS, readChartColours } from 'ioiti-ui'
import { describe, expect, it } from 'vitest'

import {
  CODE_SURFACES,
  CODE_TEXTS,
  colourOf,
  contrast,
  contrastPairs,
  FLOAT_TEXTS,
  floatOver,
  GRAINS,
  gradientColours,
  grainOf,
  INK_MATERIALS,
  inside,
  lookPairs,
  lookSelectors,
  lookSurfaces,
  lookTokens,
  OVERLAY_GRAIN,
  over,
  overlay,
  parseColor,
  themeTokens,
  toHex,
  tokensOf,
  valueOf,
} from './tokens.js'
import type { Look } from './tokens.js'

// The package's stylesheets, from disk: the tests treat a stylesheet imported as an empty one.
const read = (name: string) => readFileSync(`src/styles/${name}`, 'utf8')
const SHEETS = [read('tokens.css'), read('theme.css'), read('accents.css'), read('glass.css'), read('ink.css'), read('design.css')]

/**
 * The text colours under 4.5:1 on a surface, as the design was taken (docs/provenance.md), kept for
 * it to stay the same. A change of the palette that makes one pass, or another fail, shows here.
 */
const KNOWN_UNDER = [{ theme: 'dark', text: '--text-subtle', surface: '--surface-hover', ratio: 4.44 }]

/** The same, for every look: the design's own pairs where a look leaves them as they were. */
const KNOWN_UNDER_IN_LOOKS: (Partial<Look> & { text: string; surface: string; ratio: number })[] = [
  { theme: 'dark', material: 'flat', text: '--text-subtle', surface: '--surface-hover', ratio: 4.44 },
]

const LOOKS: Look[] = (['light', 'dark'] as const).flatMap((theme) =>
  ACCENTS.flatMap((accent) => MATERIALS.map((material) => ({ theme, accent, material }))),
)
const named = ({ theme, accent, material }: Look) => `${theme}, ${accent}, ${material}`

describe('the colours, read as the browser reads them', () => {
  it('are read in every form the stylesheets write them', () => {
    expect(toHex(parseColor('#fafafa')!)).toBe('#fafafa')
    expect(toHex(parseColor('#FFF')!)).toBe('#ffffff')
    expect(parseColor('rgba(10, 10, 10, 0.05)')).toMatchObject({ a: 0.05 })
    expect(parseColor('rgb(124 58 237 / 0.12)')).toMatchObject({ a: 0.12 })
    // Tailwind's zinc, as oklch and as hex.
    expect(toHex(parseColor('oklch(0.141 0.005 285.823)')!)).toBe('#09090b')
    expect(toHex(parseColor('oklch(0.92 0.004 286.32)')!)).toBe('#e4e4e7')
    expect(parseColor('oklch(1 0 0 / 10%)')).toMatchObject({ a: 0.1 })
    expect(parseColor('var(--border)')).toBeNull()
  })

  it('give WCAG\'s contrast: 21 for black on white, 1 for a colour on itself', () => {
    expect(contrast(parseColor('#000')!, parseColor('#fff')!)).toBeCloseTo(21, 5)
    expect(contrast(parseColor('#676772')!, parseColor('#676772')!)).toBeCloseTo(1, 5)
  })

  it('are the last set, in the order the stylesheets are imported', () => {
    // tokens.css sets the border of the dark theme to #29292C; design.css sets it again, and wins.
    expect(themeTokens(SHEETS, 'dark')['--border']).toBe('oklch(1 0 0 / 10%)')
    // The light page is one step off white, and its secondary text darker than EasyUI's.
    expect(themeTokens(SHEETS, 'light')['--background']).toBe('#fafafa')
    expect(themeTokens(SHEETS, 'light')['--muted-foreground']).toBe('#676772')
    expect(themeTokens(SHEETS, 'dark')['--text-muted']).toBe('#9a9aa3')
  })

  it('are read from the top level only: what an at-rule holds applies under its condition', () => {
    const css = ':root { --a: #000; } @media (min-width: 1px) { :root { --a: #fff; } } @custom-variant x (&:is(.x *));\n.x { --b: #111; }'
    expect(tokensOf(css, ':root')).toEqual({ '--a': '#000' })
    expect(tokensOf(css, '.x')).toEqual({ '--b': '#111' })
    expect(tokensOf(inside(css, '@media'), ':root')).toEqual({ '--a': '#fff' })
  })

  it('follow a var() to its token, or to its fallback where the token is unset', () => {
    const tokens = { '--brand': '#7c3aed', '--ring': 'var(--brand)', '--glow': 'var(--brand-glow, var(--ring))', '--wash': 'var(--unset, rgb(1 2 3 / 0.5))' }
    expect(valueOf(tokens, '--ring')).toBe('#7c3aed')
    expect(valueOf(tokens, '--glow')).toBe('#7c3aed')
    expect(colourOf(tokens, '--wash')).toMatchObject({ a: 0.5 })
    expect(valueOf(tokens, '--nothing')).toBeUndefined()
  })

  it('read a gradient as every colour it shows: its stops, and the sRGB mixes between them', () => {
    const colours = gradientColours('linear-gradient(110deg, #ff0000, oklch(0.5 0 0) 30%, rgb(0 255 0))')
    expect(colours).toHaveLength(21)
    expect([colours[0], colours[10], colours[20]].map(toHex)).toEqual(['#ff0000', toHex(parseColor('oklch(0.5 0 0)')!), '#00ff00'])
    // Half way from red to green is olive: darker than both, which the stops alone would miss.
    const olive = gradientColours('linear-gradient(#ff0000, #00ff00)')[5]
    expect(toHex(olive)).toBe('#808000')
    expect(contrast(olive, parseColor('#000')!)).toBeLessThan(contrast(parseColor('#ff0000')!, parseColor('#000')!))
    expect(gradientColours('var(--brand)')).toEqual([])
    expect(gradientColours(undefined)).toEqual([])
  })
})

describe('the grains', () => {
  // A grain's specks, as its file draws it: a PNG of grey and alpha, 8 bits each, its rows unfiltered
  // (scripts/grains.mjs); its greys, and its strongest alpha.
  const specks = (file: Buffer) => {
    let at = 8
    const data: Buffer[] = []
    let header: Buffer = Buffer.alloc(0)
    while (at < file.length) {
      const length = file.readUInt32BE(at)
      const type = file.toString('latin1', at + 4, at + 8)
      if (type === 'IHDR') header = file.subarray(at + 8, at + 8 + length)
      if (type === 'IDAT') data.push(file.subarray(at + 8, at + 8 + length))
      at += 12 + length
    }
    const [width, height] = [header.readUInt32BE(0), header.readUInt32BE(4)]
    expect([header[8], header[9]], 'grey and alpha, 8 bits each').toEqual([8, 4])
    const rows = inflateSync(Buffer.concat(data))
    const greys = new Set<number>()
    let strongest = 0
    for (let y = 0; y < height; y++) {
      const row = y * (1 + 2 * width)
      expect(rows[row], 'an unfiltered row').toBe(0)
      for (let x = 0; x < width; x++) {
        greys.add(rows[row + 1 + 2 * x])
        strongest = Math.max(strongest, rows[row + 2 + 2 * x])
      }
    }
    return { greys: [...greys].sort((a, b) => a - b).map((grey) => grey / 255), strongest: strongest / 255 }
  }
  // A brand grain's speck: its one grey, at its strongest alpha.
  const drawn = (file: Buffer) => {
    const { greys, strongest } = specks(file)
    expect(greys, 'one grey').toHaveLength(1)
    return { r: greys[0], g: greys[0], b: greys[0], a: strongest }
  }

  it('are read as their files draw them', () => {
    const files = readdirSync('src/styles').filter((name) => name.startsWith('grain-') && name !== OVERLAY_GRAIN.file)
    expect(files.sort()).toEqual(Object.keys(GRAINS).sort())
    for (const file of files) expect(drawn(readFileSync(`src/styles/${file}`)), file).toEqual(GRAINS[file])
  })

  it('have the backdrop\'s among them, opaque, black and white specks', () => {
    expect(specks(readFileSync(`src/styles/${OVERLAY_GRAIN.file}`))).toEqual({ greys: OVERLAY_GRAIN.greys, strongest: 1 })
    expect(read('glass.css')).toContain(`url("./${OVERLAY_GRAIN.file}")`)
  })

  it('blend as an overlay: a black speck darkens, a white one lightens, by their opacity', () => {
    const grey = parseColor('#808080')!
    expect(overlay(0, grey, 0.1).r).toBeLessThan(grey.r)
    expect(overlay(1, grey, 0.1).r).toBeGreaterThan(grey.r)
    expect(overlay(1, grey, 0)).toEqual({ ...grey, a: 1 })
    // Over black, an overlay changes nothing; over white, neither.
    expect(overlay(1, parseColor('#000')!, 0.5).r).toBe(0)
    expect(overlay(0, parseColor('#fff')!, 0.5).r).toBe(1)
  })

  it('are the ones the stylesheets name, read by their name', () => {
    const declared = SHEETS.join('\n').replace(/\/\*[\s\S]*?\*\//g, '')
    const named = [...declared.matchAll(/--brand-grain:\s*([^;]+);/g)].map(([, value]) => value)
    expect(named.length).toBeGreaterThan(0)
    for (const value of named) expect(Object.values(GRAINS), value).toContain(grainOf({ '--brand-grain': value }))
    expect(grainOf({})).toBeUndefined()
    expect(() => grainOf({ '--brand-grain': 'url("./sand.png")' })).toThrow('sand.png')
  })
})

describe('the contrast of text', () => {
  for (const theme of ['light', 'dark'] as const) {
    it(`is 4.5:1 at least for every text colour on every surface of the ${theme} theme`, () => {
      const pairs = contrastPairs(themeTokens(SHEETS, theme))
      expect(pairs.length).toBeGreaterThanOrEqual(50)
      const under = pairs.filter((pair) => pair.ratio < 4.5)
      const known = KNOWN_UNDER.filter((pair) => pair.theme === theme)
      expect(under.map(({ text, surface }) => ({ text, surface }))).toEqual(known.map(({ text, surface }) => ({ text, surface })))
      for (const pair of known) {
        expect(under.find((found) => found.text === pair.text && found.surface === pair.surface)?.ratio).toBeCloseTo(pair.ratio, 2)
      }
    })
  }
})

describe('every look: a theme, an accent, a material', () => {
  it('is 72 of them, and neutral and flat are the design as it was', () => {
    expect(LOOKS).toHaveLength(72)
    for (const theme of ['light', 'dark'] as const) {
      expect(lookTokens(SHEETS, { theme, accent: 'neutral', material: 'flat' })).toEqual(themeTokens(SHEETS, theme))
    }
  })

  for (const look of LOOKS) {
    it(`holds its text at 4.5:1 and its marks at 3:1 on every surface: ${named(look)}`, () => {
      const pairs = lookPairs(lookTokens(SHEETS, look), look)
      // Every text colour on every surface was read: none is lost to a format the reader does not know.
      expect(pairs.filter((pair) => pair.minimum === 4.5).length).toBeGreaterThanOrEqual(50)
      // The code colours too, on CodeBlock's surfaces.
      expect(pairs.filter((pair) => pair.text.startsWith('--code-'))).toHaveLength(CODE_TEXTS.length * CODE_SURFACES.length)
      const under = pairs.filter((pair) => pair.ratio < pair.minimum)
      const known = KNOWN_UNDER_IN_LOOKS.filter((pair) => (['theme', 'accent', 'material'] as const).every((key) => pair[key] === undefined || pair[key] === look[key]))
      expect(under.map(({ text, surface, ratio }) => `${text} on ${surface}: ${ratio.toFixed(2)}`)).toEqual(
        known.map(({ text, surface, ratio }) => `${text} on ${surface}: ${ratio.toFixed(2)}`),
      )
    })
  }

  it('has two values for every colour: what an accent or a material adds, it sets in light and in dark', () => {
    // A token of the design it sets again in one theme only keeps the design's value in the other.
    const design = new Set([...Object.keys(themeTokens(SHEETS, 'light')), ...Object.keys(themeTokens(SHEETS, 'dark'))])
    const added = (name: 'accent' | 'material', value: string, theme: 'light' | 'dark') =>
      Object.keys(Object.assign({}, ...SHEETS.map((sheet) => tokensOf(sheet, lookSelectors(name, value, theme)[1]))))
        .filter((token) => !design.has(token))
        .sort()
    for (const accent of ACCENTS.filter((accent) => accent !== 'neutral')) {
      expect(added('accent', accent, 'light'), accent).toContain('--brand')
      expect(added('accent', accent, 'dark'), accent).toEqual(added('accent', accent, 'light'))
    }
    expect(added('material', 'glass', 'light')).toContain('--glass-card')
    expect(added('material', 'glass', 'dark')).toEqual(added('material', 'glass', 'light'))
    for (const material of INK_MATERIALS) {
      expect(added('material', material, 'light'), material).toContain('--ink-card')
      expect(added('material', material, 'dark'), material).toEqual(added('material', material, 'light'))
    }
  })

  it('keeps an accent and a material apart: no token set by both', () => {
    for (const material of MATERIALS.filter((material) => material !== 'flat')) {
      const set = new Set(
        ['light', 'dark'].flatMap((theme) =>
          lookSelectors('material', material, theme as 'light' | 'dark').flatMap((selector) => SHEETS.flatMap((sheet) => Object.keys(tokensOf(sheet, selector)))),
        ),
      )
      expect(set.size, material).toBeGreaterThan(0)
      for (const accent of ACCENTS.filter((accent) => accent !== 'neutral')) {
        for (const theme of ['light', 'dark'] as const) {
          const tokens = lookSelectors('accent', accent, theme).flatMap((selector) => SHEETS.flatMap((sheet) => Object.keys(tokensOf(sheet, selector))))
          expect(tokens.filter((token) => set.has(token)), `${accent}, ${material}, ${theme}`).toEqual([])
        }
      }
    }
  })

  it('draws every ink outline in full ink, on plain paper, where more contrast is asked for', () => {
    const asked = inside(read('ink.css'), '@media (prefers-contrast: more)')
    for (const material of INK_MATERIALS) {
      for (const theme of ['light', 'dark'] as const) {
        const tokens = tokensOf(asked, lookSelectors('material', material, theme)[1])
        for (const line of ['--ink-line', '--ink-panel-line', '--ink-bar-line']) {
          expect(parseColor(tokens[line] ?? '')?.a, `${material}, ${theme}, ${line}`).toBe(1)
        }
      }
    }
    expect(asked).toMatch(/body::before\s*\{\s*display:\s*none;/)
  })

  it('has opaque surfaces, and no blur, where less transparency or more contrast is asked for', () => {
    const asked = inside(read('glass.css'), '@media (prefers-reduced-transparency: reduce), (prefers-contrast: more)')
    expect(tokensOf(asked, ':root[data-material="glass"]')).toMatchObject({
      '--glass-blur': 'none',
      '--glass-tile-blur': 'none',
      '--glass-sheen': 'none',
    })
    for (const theme of ['light', 'dark'] as const) {
      const tokens = tokensOf(asked, lookSelectors('material', 'glass', theme)[1])
      for (const surface of ['--glass-float', '--glass-frost', '--glass-bar', '--glass-card']) expect(parseColor(tokens[surface] ?? '')?.a, `${surface}, ${theme}`).toBe(1)
    }
  })

  // A menu over a page that is black (light) or white (dark) right behind it: a picture, a dark panel, an
  // inverted surface. Its glass shows it through, and its grey text still reads.
  for (const look of LOOKS.filter((look) => look.material === 'glass')) {
    it(`keeps a menu's text at 4.5:1 over black or white behind it: ${named(look)}`, () => {
      const tokens = lookTokens(SHEETS, look)
      const surface = floatOver(tokens, look)!
      for (const text of FLOAT_TEXTS) expect(contrast(colourOf(tokens, text)!, surface), text).toBeGreaterThanOrEqual(4.5)
    })
  }
})

// The row of a menu or of a list of options that the pointer or the keys are on stands on the accent's tint
// (gliding-ground.tsx), in a layer that floats (recipes.ts, FLOATING): its words, its second line, and its words in the
// accent's ink. A dangerous action stands on the neutral ground, where its red is held with every text (lookPairs).
describe('the row marked in a list that floats', () => {
  const surfaceOf: Record<Look['material'], RegExp> = { flat: /^--surface$/, glass: /^--glass-float/, sticker: /^--ink-float$/, print: /^--ink-float$/ }

  for (const look of LOOKS.filter(({ accent }) => accent !== 'neutral')) {
    it(`holds its words at 4.5:1 on the accent's tint: ${named(look)}`, () => {
      const tokens = lookTokens(SHEETS, look)
      const soft = colourOf(tokens, '--brand-soft')!
      const floating = Object.entries(lookSurfaces(tokens, look)).filter(([name]) => surfaceOf[look.material].test(name))
      expect(floating.length).toBeGreaterThan(0)
      for (const [name, under] of floating) {
        for (const text of ['--foreground', '--muted-foreground', '--brand-text']) {
          const worst = Math.min(...under.map((surface) => contrast(colourOf(tokens, text)!, over(soft, surface))))
          expect(worst, `${text} on ${name}`).toBeGreaterThanOrEqual(4.5)
        }
      }
    })
  }
})

// A row that came into a live list stands on a hovered row's ground for a moment, a bar of the accent at its start
// (motion.css, data-arrived). Its text there is every text's (lookPairs has each on --surface-hover); what it also
// holds is a badge's or a figure's tone on its own faint ground (TONE_SOFT: 5 % of it in light, 10 % in dark).
describe('the mark of a row that came by itself', () => {
  const TONES = ['--positive', '--negative', '--warning', '--info']
  const faint = (tone: NonNullable<ReturnType<typeof parseColor>>, share: number, under: NonNullable<ReturnType<typeof parseColor>>) =>
    ({ r: tone.r * share + under.r * (1 - share), g: tone.g * share + under.g * (1 - share), b: tone.b * share + under.b * (1 - share), a: 1 })

  it('is drawn as this reads it', () => {
    const motion = read('motion.css')
    expect(motion).toContain('--live-mark: var(--brand, var(--foreground));')
    expect(motion).toMatch(/@keyframes ioiti-mark-ground \{\s*0%,\s*45% \{\s*background-color: var\(--surface-hover\);/)
    expect(motion).toMatch(/@keyframes ioiti-mark-bar \{\s*0%,\s*45% \{\s*border-left-color: var\(--live-mark\);/)
  })

  for (const look of LOOKS) {
    it(`holds its badges at 4.5:1 and its bar at 3:1 on the row's ground: ${named(look)}`, () => {
      const tokens = lookTokens(SHEETS, look)
      const ground = colourOf(tokens, '--surface-hover')!
      expect(ground.a).toBe(1)
      for (const name of TONES) {
        const tone = colourOf(tokens, name)!
        expect(contrast(tone, faint(tone, look.theme === 'light' ? 0.05 : 0.1, ground)), name).toBeGreaterThanOrEqual(4.5)
      }
      const bar = colourOf(tokens, '--brand') ?? colourOf(tokens, '--foreground')!
      expect(contrast(bar, ground), 'the bar').toBeGreaterThanOrEqual(3)
    })
  }
})

// A table's headings that stay in sight (Table's maxHeight) stand on a ground of their own, opaque, in the colour of
// the panel they are in: the surface as a veil over the page (half in light, a quarter in dark), and under glass the
// card's veil over the glass's base colour (TABLE_HEAD_STAYS, src/lib/recipes.ts). Their text is the head's.
describe('the ground of a heading that stays', () => {
  const HEAD_TEXTS = ['--muted-foreground', '--foreground']
  const veiled = (colour: NonNullable<ReturnType<typeof parseColor>>, alpha: number, under: NonNullable<ReturnType<typeof parseColor>>) =>
    // sRGB where the browser mixes in oklab: between two greys this near, the two agree to the last digit kept here.
    ({ r: colour.r * alpha + under.r * (1 - alpha), g: colour.g * alpha + under.g * (1 - alpha), b: colour.b * alpha + under.b * (1 - alpha), a: 1 })

  it.each(['light', 'dark'] as const)('holds its text at 4.5:1 in %s, flat, under glass and under ink', (theme) => {
    const flat = lookTokens(SHEETS, { theme, accent: 'neutral', material: 'flat' })
    const background = colourOf(flat, '--background')
    const surface = colourOf(flat, '--surface')
    expect(background && surface).toBeTruthy()
    const ground = veiled(surface!, theme === 'light' ? 0.5 : 0.25, background!)
    for (const text of HEAD_TEXTS) expect(contrast(colourOf(flat, text)!, ground), `${text}, flat`).toBeGreaterThanOrEqual(4.5)

    const glass = lookTokens(SHEETS, { theme, accent: 'neutral', material: 'glass' })
    const card = colourOf(glass, '--glass-card')
    const base = colourOf(glass, '--glass-base')
    expect(card && base).toBeTruthy()
    const frosted = veiled(card!, card!.a, base!)
    for (const text of HEAD_TEXTS) expect(contrast(colourOf(glass, text)!, frosted), `${text}, glass`).toBeGreaterThanOrEqual(4.5)

    // Under ink, the card's own colour, opaque.
    for (const material of INK_MATERIALS) {
      const ink = lookTokens(SHEETS, { theme, accent: 'neutral', material })
      const inked = colourOf(ink, '--ink-card')
      expect(inked?.a, material).toBe(1)
      for (const text of HEAD_TEXTS) expect(contrast(colourOf(ink, text)!, inked!), `${text}, ${material}`).toBeGreaterThanOrEqual(4.5)
    }
  })
})

// A chart on a canvas is given the design's colours as values (useChartColours). Where no stylesheet is read, as
// here, they are a table the package keeps of them: each is the stylesheets' own, in both themes.
describe('the colours a canvas chart is given without a stylesheet', () => {
  const FLAT = (colours: ReturnType<typeof readChartColours>): Record<string, string> => ({
    '--text-secondary': colours.text,
    '--chart-muted': colours.muted,
    '--chart-grid': colours.grid,
    '--chart-axis': colours.axis,
    '--chart-series': colours.series,
    '--chart-positive': colours.positive,
    '--chart-negative': colours.negative,
    ...Object.fromEntries(colours.compare.map((colour, index) => [`--chart-compare-${index + 1}`, colour])),
    ...Object.fromEntries(colours.gain.map((colour, index) => [`--chart-gain-${index + 1}`, colour])),
    ...Object.fromEntries(colours.loss.map((colour, index) => [`--chart-loss-${index + 1}`, colour])),
    '--info': colours.tones.info,
    '--positive': colours.tones.positive,
    '--negative': colours.tones.negative,
    '--warning': colours.tones.warning,
  })

  it.each(['light', 'dark'] as const)('are the stylesheets\' in %s', (theme) => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    const given = FLAT(readChartColours())
    document.documentElement.classList.remove('dark')
    const said = themeTokens(SHEETS, theme)
    expect(Object.keys(given)).toHaveLength(23)
    for (const [token, colour] of Object.entries(given)) expect(colour, token).toBe(toHex(colourOf(said, token)!))
  })
})

// A matrix tints a cell with its colour, at most 40 % of it over the surface (12 % for the one tone of an unsigned
// scale, the text's own colour): the figure written on it is the text's colour, and holds 4.5:1 on the strongest.
describe('the strongest tint of a matrix', () => {
  const tinted = (colour: NonNullable<ReturnType<typeof parseColor>>, share: number, under: NonNullable<ReturnType<typeof parseColor>>) =>
    ({ r: colour.r * share + under.r * (1 - share), g: colour.g * share + under.g * (1 - share), b: colour.b * share + under.b * (1 - share), a: 1 })

  it.each(['light', 'dark'] as const)('holds its figure at 4.5:1 in %s, on every surface a matrix stands on', (theme) => {
    const tokens = lookTokens(SHEETS, { theme, accent: 'neutral', material: 'flat' })
    const text = colourOf(tokens, '--foreground')!
    for (const surface of ['--background', '--surface']) {
      const under = colourOf(tokens, surface)!
      for (const [token, share] of [['--chart-positive', 0.4], ['--chart-negative', 0.4], ['--foreground', 0.12]] as const) {
        expect(contrast(text, tinted(colourOf(tokens, token)!, share, under)), `${token} on ${surface}`).toBeGreaterThanOrEqual(4.5)
      }
    }
  })
})
