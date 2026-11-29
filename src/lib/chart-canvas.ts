// The design's colours for a chart drawn on a canvas (a price chart of another library, a drawing of one's own). The
// package's own charts are SVG and name the tokens (`var(--chart-series)`): a canvas knows no custom property, so it
// is given their values, and told when the look changes them. Every chart token is a plain colour (theme.css), and an
// accent gives the series its own (accents.css): what is read here is what the stylesheet says today.
import { useMemo, useSyncExternalStore } from 'react'

/** The colours a chart draws with, as a canvas takes them: each a value, none a custom property. */
export interface ChartColours {
  /** A scale's figures, a label. */
  text: string
  /** What recedes: a series with no colour of its own. */
  muted: string
  /** The lines behind the data, and those of the axes. */
  grid: string
  axis: string
  /** One series: the accent's, where the look has one. */
  series: string
  /** What rose, and what fell: a candle, a bar by its sign. */
  positive: string
  negative: string
  /** Things compared, in their order: four, never recycled (a fifth is `muted`). */
  compare: [string, string, string, string]
  /** Gains and losses by size, from the faintest to the strongest. */
  gain: [string, string, string, string]
  loss: [string, string, string, string]
  /** A mark's colour by what it means, as text has it: a moment marked, a level. */
  tones: { neutral: string; info: string; positive: string; negative: string; warning: string }
}

/**
 * The tokens read, and the design's own values of each (neutral, flat): what a place with no stylesheet is given.
 * gallery/src/tokens.test.ts holds them to theme.css and tokens.css.
 */
const TOKENS = {
  '--text-secondary': ['#52525b', '#a1a1a6'],
  '--chart-muted': ['#a1a1aa', '#52525b'],
  '--chart-grid': ['#e4e4e7', '#27272a'],
  '--chart-axis': ['#d4d4d8', '#3f3f46'],
  '--chart-series': ['#2563eb', '#3b82f6'],
  '--chart-positive': ['#059669', '#059669'],
  '--chart-negative': ['#dc2626', '#ef4444'],
  '--chart-compare-1': ['#2563eb', '#3b82f6'],
  '--chart-compare-2': ['#e8590c', '#d95926'],
  '--chart-compare-3': ['#0d9488', '#199e70'],
  '--chart-compare-4': ['#e65ccf', '#d936d9'],
  '--chart-gain-1': ['#2dd4bf', '#115e59'],
  '--chart-gain-2': ['#14b8a6', '#0f766e'],
  '--chart-gain-3': ['#0f766e', '#14b8a6'],
  '--chart-gain-4': ['#115e59', '#2dd4bf'],
  '--chart-loss-1': ['#f87171', '#991b1b'],
  '--chart-loss-2': ['#ef4444', '#b91c1c'],
  '--chart-loss-3': ['#b91c1c', '#ef4444'],
  '--chart-loss-4': ['#991b1b', '#f87171'],
  '--info': ['#0369a1', '#38bdf8'],
  '--positive': ['#047857', '#34d399'],
  '--negative': ['#b91c1c', '#f87171'],
  '--warning': ['#a14a08', '#fbbf24'],
} as const satisfies Record<string, readonly [light: string, dark: string]>

type Token = keyof typeof TOKENS

/**
 * The design's colours as the page has them now: the theme's, the accent's series, the material's tones. Read from the
 * document, for a chart outside React, or once; `useChartColours` reads them again when the look changes. Where no
 * stylesheet says them (a test in jsdom, a server), the design's own values for the theme in force.
 */
export function readChartColours(): ChartColours {
  const root = typeof document === 'undefined' ? undefined : document.documentElement
  const styles = root ? getComputedStyle(root) : undefined
  const dark = root?.classList.contains('dark') ?? false
  // A browser gives a custom property with its references followed; what does not (jsdom) is followed here: an
  // accent's series is `var(--brand)`.
  const followed = (value: string, depth = 0): string => {
    const reference = /^var\(\s*(--[\w-]+)\s*(?:,\s*(.+))?\)$/.exec(value)
    if (!reference || depth > 4) return value
    const next = styles?.getPropertyValue(reference[1] ?? '').trim()
    return next ? followed(next, depth + 1) : followed((reference[2] ?? '').trim(), depth + 1)
  }
  const read = (token: Token) => {
    const value = followed(styles?.getPropertyValue(token).trim() ?? '')
    return value ? value.toLowerCase() : TOKENS[token][dark ? 1 : 0]
  }
  return {
    text: read('--text-secondary'),
    muted: read('--chart-muted'),
    grid: read('--chart-grid'),
    axis: read('--chart-axis'),
    series: read('--chart-series'),
    positive: read('--chart-positive'),
    negative: read('--chart-negative'),
    compare: [read('--chart-compare-1'), read('--chart-compare-2'), read('--chart-compare-3'), read('--chart-compare-4')],
    gain: [read('--chart-gain-1'), read('--chart-gain-2'), read('--chart-gain-3'), read('--chart-gain-4')],
    loss: [read('--chart-loss-1'), read('--chart-loss-2'), read('--chart-loss-3'), read('--chart-loss-4')],
    tones: {
      neutral: read('--text-secondary'),
      info: read('--info'),
      positive: read('--positive'),
      negative: read('--negative'),
      warning: read('--warning'),
    },
  }
}

// The look is written on <html>: its class (dark), its accent, its material. Heard there, not from the theme's
// provider: a chart's own effect runs before the provider writes the class, and would read the colours of before.
const LOOK = ['class', 'data-accent', 'data-material']
const listeners = new Set<() => void>()
let observer: MutationObserver | undefined

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  if (!observer && typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
    observer = new MutationObserver(() => listeners.forEach((told) => told()))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: LOOK })
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      observer?.disconnect()
      observer = undefined
    }
  }
}

const look = () => {
  const root = document.documentElement
  return `${root.classList.contains('dark') ? 'dark' : 'light'} ${root.getAttribute('data-accent') ?? ''} ${root.getAttribute('data-material') ?? ''}`
}

/**
 * The design's colours for a chart on a canvas, given again when the theme, the accent or the material changes: the
 * chart applies them where it stands (`chart.applyOptions(…)`), and is not made again, its zoom kept. The same object
 * while the look is the same.
 */
export function useChartColours(): ChartColours {
  const shown = useSyncExternalStore(subscribe, look, () => 'light  ')
  // Read once for each look: `shown` is what says it changed.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => readChartColours(), [shown])
}

/**
 * A colour made see-through, as a canvas takes it: `withAlpha('#059669', 0.25)` is `rgba(5, 150, 105, 0.25)`. A hex of
 * three or six digits; any other colour is given back as it is.
 */
export function withAlpha(colour: string, alpha: number): string {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(colour.trim())?.[1]
  if (!hex) return colour
  const digits = hex.length === 3 ? [...hex].map((digit) => digit + digit) : [hex.slice(0, 2), hex.slice(2, 4), hex.slice(4, 6)]
  const [red, green, blue] = digits.map((pair) => Number.parseInt(pair, 16))
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`
}
