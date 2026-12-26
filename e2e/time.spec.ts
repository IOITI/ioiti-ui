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

/**
 * Clicks *press* in the scene *id*, then counts the pictures drawn by its chart, a canvas, at each frame for *ms*: one, it
 * was not drawn again; two or three, at once (a library may draw its last frame twice); more, on its way.
 */
const pictures = (page: Page, id: string, press: string, ms = 600) =>
  page.evaluate(
    async ([id, press, ms]) => {
      const scene = document.getElementById(id)!
      const button = [...scene.querySelectorAll<HTMLElement>('button, [role="radio"]')].find((each) => each.textContent?.trim() === press)
      if (!button) throw new Error(`no button "${press}"`)
      scene.scrollIntoView({ block: 'center', behavior: 'instant' })
      const canvas = [...scene.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0]
      const small = new OffscreenCanvas(96, 48).getContext('2d', { willReadFrequently: true })!
      const read = () => {
        small.clearRect(0, 0, 96, 48)
        small.drawImage(canvas, 0, 0, 96, 48)
        return small.getImageData(0, 0, 96, 48).data.join()
      }
      const seen = new Set([read()])
      button.click()
      const until = performance.now() + ms
      while (performance.now() < until) {
        await new Promise(requestAnimationFrame)
        seen.add(read())
      }
      return seen.size
    },
    [id, press, ms] as const,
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

test.describe('candles sent to a moment', () => {
  test('are drawn on their way there', { tag: ['@smoke'] }, async ({ page }) => {
    await open(page)
    expect(await pictures(page, 'candles', 'The halt')).toBeGreaterThan(6)
    // Far away: back, then in again.
    expect(await pictures(page, 'candles', 'Friday’s close')).toBeGreaterThan(6)
    // The bars in view, as the table says them once there: Friday's, and no other day's.
    const rows = page.locator('#candles tbody tr')
    await expect(rows.first()).toContainText('18 Dec')
    await expect(rows).toHaveCount(10)
  })

  test('are there at once where motion is reduced', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await open(page)
    expect(await pictures(page, 'candles', 'The halt')).toBeLessThan(4)
  })
})

test.describe('a tab come back to', () => {
  const back = async (page: Page) => {
    await open(page)
    const line = page.locator('#back .glass-tile').first().locator('p').last()
    await expect(line).toHaveText('+6.5%up 6.5%on yesterday')
    const height = () => page.locator('#back').evaluate((scene) => scene.getBoundingClientRect().height)
    const before = await height()
    await page.locator('#back').getByRole('button', { name: 'Come back an hour later' }).click()
    await expect(page.locator('#back')).toContainText(/\+€310\.20 since \d\d:\d\d/)
    await expect(page.locator('#back')).toContainText(/\+9 since \d\d:\d\d/)
    await expect(page.locator('#back')).toContainText(/\u22120\.3 pts since \d\d:\d\d/)
    // In place of the line under it: no tile grows.
    expect(await height()).toBe(before)
  }

  test('says by how much its figures changed, in place of the line under them', { tag: ['@smoke'] }, async ({ page }) => {
    await back(page)
  })

  test('says it where motion is reduced too', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await back(page)
  })

  test('leaves a line that holds a control where it is', async ({ page }) => {
    await open(page)
    const line = page.locator('#back .glass-tile').first().locator('p').last()
    await line.locator('span').last().evaluate((hint) => {
      const link = document.createElement('a')
      link.href = '#back'
      link.textContent = 'why'
      hint.append(link)
    })
    await page.locator('#back').getByRole('button', { name: 'Come back an hour later' }).click()
    await expect(page.locator('#back')).toContainText('+9 since')
    await expect(line.getByRole('link', { name: 'why' })).toBeVisible()
    expect(await line.locator('> span').first().evaluate((usual) => getComputedStyle(usual).opacity)).toBe('1')
    await expect(line.locator('> span').last()).toBeHidden()
  })
})
