// What is longer than its place, as only a browser lays it out. A name is as long as the reader made it and a setting's key is
// one word, where the gallery's are short: they are made long by hand. Each is cut or folded in its box, on the narrowest
// screen (an iPhone whose display is zoomed) as on a computer's.
import type { Locator, Page } from '@playwright/test'

import { arrived, expect, test } from './fixtures'

const LONG = 'kernel_regression_against_three_moving_averages_sold_five_minutes_before_the_close_of_the_market'
const WIDTHS = [320, 1280]

async function visit(page: Page, path: string, width: number): Promise<void> {
  await page.setViewportSize({ width, height: 844 })
  await page.goto(path)
  await arrived(page)
}

const example = (page: Page, name: string) => page.locator(`[data-example="${name}"]`)

/** How far a text of a box, once LONG, is drawn past the box's sides, in pixels. */
function pastItsBox(box: Locator, said: string): Promise<number> {
  return box.evaluate(
    (element, [before, after]) => {
      const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      for (let text = texts.nextNode() as Text | null; text; text = texts.nextNode() as Text | null) {
        if (text.data !== before) continue
        text.data = after
        const range = document.createRange()
        range.selectNodeContents(text)
        const { left, right } = element.getBoundingClientRect()
        return Math.round(Math.max(0, ...[...range.getClientRects()].map((line) => Math.max(left - line.left, line.right - right))))
      }
      throw new Error(`no "${before}" there`)
    },
    [said, LONG] as const,
  )
}

for (const width of WIDTHS) {
  test(`${width} px wide, a chip stays in its field, its × in reach`, { tag: ['@smoke'] }, async ({ page }) => {
    await visit(page, '/components/choices/multi-select', width)
    const customers = example(page, 'customers')
    const remove = customers.getByRole('button', { name: 'Remove Atelier Brun' })
    await remove.evaluate((button, name) => (button.previousElementSibling!.textContent = name), LONG)
    const [itsOwn, clear] = [(await remove.boundingBox())!, (await customers.getByRole('button', { name: 'Clear' }).boundingBox())!]
    expect(itsOwn.x + itsOwn.width).toBeLessThanOrEqual(clear.x)
  })

  test(`${width} px wide, what is compared stays in its column`, { tag: ['@smoke'] }, async ({ page }) => {
    await visit(page, '/components/tables/comparison-table', width)
    const table = example(page, 'plans').getByRole('table', { name: 'Plans compared' })
    // The plan shown first on a phone, which shows one at a time.
    expect(await pastItsBox(table.getByRole('cell').filter({ hasText: '50 GB' }), '50 GB')).toBe(0)
    expect(await pastItsBox(table.getByRole('columnheader').filter({ hasText: 'Up to ten' }), 'Up to ten')).toBe(0)
  })

  test(`${width} px wide, what a page and a part say of themselves folds`, { tag: ['@smoke'] }, async ({ page }) => {
    await visit(page, '/components/layout/page-header', width)
    const orders = 'Every order of the last 90 days, newest first.'
    expect(await pastItsBox(page.getByRole('main').getByText(orders).first(), orders)).toBe(0)
    await visit(page, '/components/layout/panel', width)
    const part = page.getByRole('main').locator('section > header h2 + p').first()
    expect(await pastItsBox(part, (await part.textContent())!)).toBe(0)
  })

  test(`${width} px wide, tabs and a range of days in a row are no wider than it`, { tag: ['@smoke'] }, async ({ page }) => {
    /** How much wider than its place a component is, once in a row of others. */
    const beyond = (component: Locator) =>
      component.evaluate((element) => {
        const place = element.parentElement!
        place.style.cssText = 'display: flex; flex-wrap: wrap; width: 200px; padding: 0'
        return Math.round(Math.max(0, element.getBoundingClientRect().width - 200))
      })
    await visit(page, '/components/navigation/tabs', width)
    expect(await beyond(page.getByRole('main').getByRole('tablist').first().locator('..'))).toBe(0)
    await visit(page, '/components/dates/date-range-filter', width)
    expect(await beyond(page.getByRole('main').getByRole('button', { name: '30 days' }).first().locator('..'))).toBe(0)
  })
}

// A line may break between a sign and a currency: in a cell too narrow for it, an amount left its "+" alone over the rest.
test('an amount stays beside its sign', { tag: ['@smoke'] }, async ({ page }) => {
  await visit(page, '/components/figures/signed-value', 1280)
  const lines = await page
    .getByRole('main')
    .getByText(/^[+−]€[\d.,]+$/)
    .first()
    .evaluate((amount: HTMLElement) => {
      amount.parentElement!.style.width = '1px'
      const range = document.createRange()
      range.selectNodeContents(amount)
      return new Set([...range.getClientRects()].map((line) => Math.round(line.top))).size
    })
  expect(lines).toBe(1)
})
