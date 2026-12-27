// What joins or leaves makes room, and the parts of one thing change together (AGENTS.md): each played on the Motion page, and
// read between the place it had and the one it has. Reduced, it is there at once.
import type { Page } from '@playwright/test'

import { arrived, expect, film, test } from './fixtures'

type Measure = 'width' | 'height' | 'left' | 'top' | 'opacity'

/**
 * Films what a button of the scene *part* is in starts, by its first words, reading one measure of *part* (every element of that
 * selector): how many of them were seen between what they were and what they became. What jumps is seen at neither.
 */
async function between(page: Page, press: string, part: string, measure: Measure) {
  const seen = await page.evaluateHandle(() => new Map<Element, number[]>())
  const button = page.locator(`${part.split(' ')[0]} button`).filter({ hasText: new RegExp(`^${press}`) })
  await film(page, button.first(), () =>
    page.evaluate(
      ([seen, part, measure]) => {
        for (const each of document.querySelectorAll(part)) {
          const value = measure === 'opacity' ? Number(getComputedStyle(each).opacity) : each.getBoundingClientRect()[measure]
          seen.set(each, [...(seen.get(each) ?? []), value])
        }
      },
      [seen, part, measure] as const,
    ),
  )
  return seen.evaluate(
    (seen) =>
      [...seen.values()].filter((values) => {
        const [first, last] = [values[0], values.at(-1)!]
        return values.some((value) => value > Math.min(first, last) + 0.02 && value < Math.max(first, last) - 0.02)
      }).length,
  )
}

const open = async (page: Page) => {
  await page.goto('/foundations/motion')
  await arrived(page)
}

/** The same, its clock ready to be moved by hand. */
const openToFilm = async (page: Page) => {
  await page.clock.install()
  await open(page)
}

/** What each scene plays: a button's words, what moves, and by which measure. */
const PLAYED: [name: string, press: string, part: string, measure: Measure][] = [
  ['a list makes room for what comes', 'Add a change', '#room dl > *, #room ul > li', 'top'],
  ['a button glides to its new words', 'Print', '#buttons button', 'width'],
  ['a value goes where it is sent', 'All day, three weeks', '#values [data-thumb]', 'left'],
  ['a panel glides to what has loaded', 'Load none', '#loading section', 'height'],
  ['the digits of a count roll', 'Next check', '#counts *', 'top'],
  ['an agent’s steps make room for the next', 'Ask again', '#agent *', 'height'],
  ['a sidebar folds as one', 'Collapse', '#shell aside', 'width'],
]

test.describe('the parts of one thing', () => {
  for (const [name, press, part, measure] of PLAYED)
    test(name, { tag: ['@smoke'] }, async ({ page }) => {
      await openToFilm(page)
      expect(await between(page, press, part, measure)).toBeGreaterThan(0)
    })

  test('a series hidden leaves its room to the others', { tag: ['@smoke'] }, async ({ page }) => {
    await openToFilm(page)
    expect(await between(page, 'Shop', '#legend svg path', 'height')).toBeGreaterThan(0)
  })

  test('what goes is out of reach as it fades, then gone', { tag: ['@smoke'] }, async ({ page }) => {
    await open(page)
    const room = page.locator('#room')
    await room.scrollIntoViewIfNeeded()
    const rows = await room.getByText('Discount').count()
    expect(rows).toBe(1)
    const leaving = await page.evaluate(async () => {
      const button = [...document.querySelectorAll<HTMLElement>('#room button')].find((each) => each.textContent === 'Take the second away')!
      button.click()
      await new Promise(requestAnimationFrame)
      const gone = document.querySelector<HTMLElement>('#room [data-gone]')
      return gone && { inert: gone.inert, hidden: gone.getAttribute('aria-hidden') }
    })
    expect(leaving).toEqual({ inert: true, hidden: 'true' })
    await expect(room.getByText('Discount')).toHaveCount(0)
    // Nothing of it is left on the list.
    await expect(room.locator('[data-gone], [data-gliding]')).toHaveCount(0)
  })

  test('a search narrows in place: its rows at once, its edge gliding to them', { tag: ['@smoke'] }, async ({ page }) => {
    // Chromium says it on the window alone, where an application's own reports hear it.
    await page.addInitScript(() => addEventListener('error', (event) => (document.documentElement.dataset.said = event.message)))
    await open(page)
    await page.locator('#search').getByRole('combobox').click()
    const search = page.getByPlaceholder('Search a product')
    await search.fill('pen')
    await expect(page.getByRole('option')).toHaveCount(3)
    await expect(page.getByRole('option').first()).toBeInViewport()
    // No size changed again while the browser was telling them.
    await expect(page.locator('html')).not.toHaveAttribute('data-said')
  })

  test('one hint after another is there at once, alone', { tag: ['@smoke'] }, async ({ page }) => {
    await open(page)
    const layers = page.locator('#pass')
    await layers.getByRole('button', { name: 'Bold' }).scrollIntoViewIfNeeded()
    await layers.getByRole('button', { name: 'Heading' }).hover()
    const hints = page.locator('[role="tooltip"]:visible')
    await expect(hints).toHaveText('Heading')
    // The first waited to open; the next is there in the frames that follow the pointer.
    await layers.getByRole('button', { name: 'Bold' }).hover()
    expect(await page.evaluate(() => new Promise<string[]>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve([...document.querySelectorAll('[role="tooltip"]')].map((each) => each.textContent ?? ''))))
    }))).toContain('Bold')
    await expect(hints).toHaveText('Bold')
    await page.keyboard.press('Escape')
    await expect(hints).toHaveCount(0)
  })

  test('the toasts that wait show behind the one read', async ({ page }) => {
    await open(page)
    await page.locator('#pass').getByRole('button', { name: 'Three toasts' }).click()
    await expect(page.getByRole('status').getByText('Order sent')).toBeVisible()
    await expect(page.locator('[data-behind]')).toHaveCount(2)
    await expect(page.getByRole('status').filter({ hasText: 'Label printed' })).toHaveCount(0)
  })

  test('is there at once under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openToFilm(page)
    for (const [name, press, part, measure] of PLAYED) expect(await between(page, press, part, measure), name).toBe(0)
    expect(await between(page, 'Shop', '#legend svg path', 'height'), 'a chart').toBe(0)
  })
})
