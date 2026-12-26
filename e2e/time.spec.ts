// What goes from one moment to another without a jump: a message that comes, a chart sent elsewhere, a day played again, a
// panel that opens large. Read as it is drawn, frame after frame, on the Motion page: only a browser can say it.
import type { Page } from '@playwright/test'

import { arrived, expect, test } from './fixtures'

async function open(page: Page) {
  await page.goto('foundations/motion')
  await arrived(page)
}

/** Presses the button *press*, then reads one measure of the element *of* at each frame, for *ms*. */
const filmed = (page: Page, press: string, of: string, measure: 'top' | 'height' | 'width', ms = 600) =>
  page.evaluate(
    async ([press, of, measure, ms]) => {
      const scene = document.querySelector(of.split(' ')[0])!
      const button = [...scene.querySelectorAll('button')].find((each) => each.textContent?.trim() === press)
      if (!button) throw new Error(`no button "${press}"`)
      button.scrollIntoView({ block: 'center', behavior: 'instant' })
      await new Promise(requestAnimationFrame)
      const read = () => document.querySelector(of)!.getBoundingClientRect()[measure]
      const values = [read()]
      button.click()
      const until = performance.now() + ms
      while (performance.now() < until) {
        await new Promise(requestAnimationFrame)
        values.push(read())
      }
      return values
    },
    [press, of, measure, ms] as const,
  )

/** Seen between where it was and where it is, and never beyond, in steps of which none is most of the way. */
function expectGlide(values: number[]) {
  const [first, last] = [values[0], values.at(-1)!]
  const way = Math.abs(last - first)
  expect(way, `from ${first} to ${last}`).toBeGreaterThan(4)
  const inside = values.filter((value) => value > Math.min(first, last) + 0.5 && value < Math.max(first, last) - 0.5)
  expect(inside.length, values.map(Math.round).join(' ')).toBeGreaterThan(2)
  for (const value of values) {
    expect(value).toBeGreaterThan(Math.min(first, last) - 1)
    expect(value).toBeLessThan(Math.max(first, last) + 1)
  }
}

test.describe('a message under a condition of the page', () => {
  test('what is below makes room as it comes, and closes up as it goes', { tag: ['@smoke'] }, async ({ page }) => {
    await open(page)
    const alert = page.locator('#says').getByRole('alert')
    expectGlide(await filmed(page, 'Close the shop', '#says button', 'top'))
    await expect(alert).toHaveCount(1)
    expectGlide(await filmed(page, 'Open the shop', '#says button', 'top'))
    await expect(alert).toHaveCount(0)
    await expect(page.locator('#says')).not.toContainText('The shop is closed')
  })

  test('is there at once where motion is reduced', { tag: ['@smoke'] }, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await open(page)
    const tops = await filmed(page, 'Close the shop', '#says button', 'top')
    expect(new Set(tops.map(Math.round)).size).toBe(2)
  })
})
