// What the design looks like, held pixel by pixel: the first example of every family, in light and dark, and the
// pages that show the most of a look (its colours, its glass, its ink) in five looks. The baselines are made on Linux, by CI
// (playwright.config.ts): a change that moves a pixel shows as a diff to look at, and is made the new baseline on
// purpose.
//
// Each picture is the same at every run: the clock stands at one moment, Math.random is seeded, motion is reduced and
// the animations stopped, the fonts loaded. The examples that move or read the time as they run are not pictured; the
// gallery's version, which every release changes, is made invisible.
import { fileURLToPath } from 'node:url'

import type { Page } from '@playwright/test'

import { arrived, expect, settled, test } from './fixtures'
import { FAMILIES } from './pages'

const MOMENT = new Date('2026-11-24T10:00:00Z')

/** Families whose first example moves on its own, or reads the time or the network as it runs. */
const LIVE = new Set([
  'live-line-chart',
  'world-clock',
  'live-value',
  'status-island',
  'animated-number',
  'loader',
  'skeleton',
  'ai-agent-activity',
  'ai-response',
  'request-status',
  'toast',
  'undo-toast',
  'product-tour',
])

async function steady(page: Page, scheme: 'light' | 'dark') {
  await page.clock.setFixedTime(MOMENT)
  await page.addInitScript(() => {
    let seed = 42
    Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  })
  await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
}

async function still(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  await settled(page)
}

const SHOT = { animations: 'disabled', caret: 'hide' } as const

/**
 * An example's picture, without the page's contents bar ("On this page"): sticky over the top of a tall example, it is
 * the page's, not the example's, and its progress line moves with the page's length (a guideline longer, a badge gone).
 */
const EXAMPLE_SHOT = { ...SHOT, stylePath: fileURLToPath(new URL('./example-shot.css', import.meta.url)) } as const

/** The window the pictures are taken in (playwright.config.ts), and what a page takes of its height above an example. */
const WINDOW = { width: 1280, height: 800 }
const ROOM = 160

for (const family of FAMILIES) {
  if (LIVE.has(family.slug)) continue
  for (const scheme of ['light', 'dark'] as const) {
    test(`${family.path}, its first example, in ${scheme}`, async ({ page }) => {
      await steady(page, scheme)
      await page.goto(family.path)
      await arrived(page)
      const example = page.locator(`[data-example="${family.firstExample}"]`)
      await expect(example).toBeVisible()
      await still(page)
      // The page scrolls in its own frame, the window's height less the top bar: what is lower is not painted. A tall
      // example is pictured whole in a window as tall as it needs, its width the same.
      const height = (await example.boundingBox())?.height ?? 0
      if (height + ROOM > WINDOW.height) {
        await page.setViewportSize({ width: WINDOW.width, height: Math.ceil(height + ROOM) })
        await still(page)
      }
      await expect(example).toHaveScreenshot(`${family.slug}--${scheme}.png`, EXAMPLE_SHOT)
    })
  }
}

/** The looks pictured: the design as it was, an accent under glass, a gradient accent, golden hour under each ink. */
const LOOKS = [
  ['neutral', 'flat'],
  ['violet', 'glass'],
  ['bloom', 'flat'],
  ['golden', 'sticker'],
  ['golden', 'print'],
] as const

const LOOK_PAGES = ['/foundations/themes', '/foundations/colours', '/patterns/dashboard', '/patterns/sign-in', '/patterns/not-found']

/**
 * The gallery's version, under its name in the sidebar: a release changes it and nothing of the design. Its words are
 * made invisible, which leaves the same pixels whatever their length (a mask's box was as wide as them: v1.0.0-rc.1
 * moved every page).
 */
const VERSION = /^v\d+\.\d+\.\d+(?:-[\w.]+)?$/

for (const path of LOOK_PAGES) {
  for (const [accent, material] of LOOKS) {
    test(`${path} in ${accent}, ${material}`, async ({ page }) => {
      await steady(page, 'light')
      // The look a person picked, kept where LookPicker keeps it (beside the theme's key): shown from the first paint.
      await page.addInitScript(
        ([a, m]) => {
          window.localStorage.setItem('ioiti-gallery.theme.accent', a)
          window.localStorage.setItem('ioiti-gallery.theme.material', m)
        },
        [accent, material],
      )
      await page.goto(path)
      await arrived(page)
      await still(page)
      for (const version of await page.getByText(VERSION).all()) await version.evaluate((node) => (node.style.visibility = 'hidden'))
      await expect(page).toHaveScreenshot(`${path.slice(1).replaceAll('/', '-')}--${accent}-${material}.png`, SHOT)
    })
  }
}
