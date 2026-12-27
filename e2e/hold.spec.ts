// What is held and dragged (AGENTS.md, "What is held is written by hand"), and what glides with it: a stretch of a chart,
// charts read together, a map's links on its cards, a row undone, a list put in order, a toast pushed away, text followed
// to its end. Read on its way, with a real pointer or a real finger: only a browser can say it.
import type { Locator, Page } from '@playwright/test'

import { arrived, expect, film, openToFilm, stopClock, test } from './fixtures'

const demo = (page: Page, id: string) => page.locator(`#${id}`)

async function open(page: Page) {
  await page.goto('foundations/motion')
  await arrived(page)
}

/** In sight, and where it is there. */
async function boxOf(target: Locator) {
  await target.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
  return (await target.boundingBox())!
}

/** The words of the page that are selected. */
const selected = (page: Page) => page.evaluate(() => getSelection()!.toString())

/** A finger, as the browser feels one: down, moved by steps, up. Chromium's own protocol. */
async function finger(page: Page) {
  const client = await page.context().newCDPSession(page)
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', points: { x: number; y: number }[]) =>
    client.send('Input.dispatchTouchEvent', { type, touchPoints: points })
  return {
    down: (x: number, y: number) => send('touchStart', [{ x, y }]),
    move: async (from: { x: number; y: number }, to: { x: number; y: number }, steps = 8) => {
      for (let step = 1; step <= steps; step++) {
        await send('touchMove', [{ x: from.x + ((to.x - from.x) * step) / steps, y: from.y + ((to.y - from.y) * step) / steps }])
        await page.waitForTimeout(16)
      }
    },
    up: () => send('touchEnd', []),
  }
}

test.describe('a stretch of a chart', () => {
  test('is dragged across it, its scales gliding there; Escape gives a drag up; the button gives the whole back', { tag: ['@smoke'] }, async ({ page }) => {
    await openToFilm(page)
    const scene = demo(page, 'stretch')
    const whole = scene.getByRole('button', { name: 'Whole period' })
    await whole.click()
    await expect(whole).toBeHidden()
    const chart = scene.locator('svg[role="img"]')
    const box = await boxOf(chart)
    const y = box.y + box.height / 2
    const caption = scene.locator('caption')
    await expect(caption).toHaveText('Orders a day')

    await page.mouse.move(box.x + box.width * 0.4, y)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width * 0.6, y, { steps: 6 })
    await expect(chart.locator('rect[fill="var(--chart-series)"]')).toBeVisible()
    await page.keyboard.press('Escape')
    await page.mouse.up()
    await expect(caption).toHaveText('Orders a day')

    // How wide the line is drawn, before it is let go of and at each picture of its way. The hand has left the chart, and
    // selects none of the words under it.
    await page.mouse.move(box.x + box.width * 0.4, y)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width * 0.6, y, { steps: 6 })
    await page.mouse.move(box.x + box.width * 0.6, box.y + box.height + 60)
    const line = chart.locator('path[stroke="var(--chart-series)"]').first()
    const widths: number[] = []
    await film(page, () => page.mouse.up(), async () => widths.push(await line.evaluate((path: SVGPathElement) => Math.round(path.getBBox().width))))
    expect(new Set(widths).size).toBeGreaterThan(4)
    expect(widths.at(-1)!).toBeGreaterThan(widths[0] * 3)
    expect(await selected(page)).toBe('')
    await expect(caption).toContainText('From ')
    await whole.click()
    await expect(caption).toHaveText('Orders a day')
  })

  test('is extended by the keys and gone to with Enter', { tag: ['@smoke'] }, async ({ page }) => {
    await open(page)
    const chart = demo(page, 'together').locator('svg[role="img"]').first()
    await chart.focus()
    await page.keyboard.press('ArrowRight')
    for (let step = 0; step < 6; step++) await page.keyboard.press('Shift+ArrowRight')
    await expect(chart.locator('rect[fill="var(--chart-series)"]')).toBeVisible()
    await page.keyboard.press('Enter')
    // In every chart of the group.
    await expect(demo(page, 'together').getByRole('button', { name: 'Whole period' })).toHaveCount(3)
    await page.keyboard.press('Escape')
    await expect(demo(page, 'together').getByRole('button', { name: 'Whole period' })).toHaveCount(0)
  })
})

test.describe('by a finger', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } })
  test.skip(({ browserName }) => browserName !== 'chromium', 'a finger is Chromium’s protocol')

  test('a chart is read by one that moves, chosen by one that held first, and the page still scrolls', async ({ page }) => {
    await open(page)
    const scene = demo(page, 'together')
    const chart = scene.locator('svg[role="img"]').first()
    const box = await boxOf(chart)
    const [y, from, to] = [box.y + box.height / 2, box.x + box.width * 0.4, box.x + box.width * 0.75]
    const touch = await finger(page)
    const whole = scene.getByRole('button', { name: 'Whole period' })

    await touch.down(from, y)
    await touch.move({ x: from, y }, { x: to, y })
    await expect(chart.locator('circle')).toHaveCount(1)
    await touch.up()
    await expect(whole).toHaveCount(0)

    await touch.down(from, y)
    await page.waitForTimeout(450)
    await touch.move({ x: from, y }, { x: to, y: y + 30 })
    await touch.up()
    await expect(whole).toHaveCount(3)

    const top = await page.evaluate(() => [...document.querySelectorAll('*')].map((each) => each.scrollTop).reduce((a, b) => a + b, 0))
    await touch.down(from, y)
    await touch.move({ x: from, y }, { x: from, y: y - 200 })
    await touch.up()
    await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('*')].map((each) => each.scrollTop).reduce((a, b) => a + b, 0))).toBeGreaterThan(top + 50)
  })

  test('an item of a list goes with it by its grip', async ({ page }) => {
    await open(page)
    const scene = demo(page, 'sort')
    const grip = await boxOf(scene.getByRole('button', { name: 'Move Orders' }))
    const touch = await finger(page)
    const at = { x: grip.x + grip.width / 2, y: grip.y + grip.height / 2 }
    await touch.down(at.x, at.y)
    await touch.move(at, { x: at.x, y: at.y + 90 })
    await touch.up()
    await expect(scene.getByText('In the table: Returns, Stock, Orders, Visits.')).toBeVisible()
  })
})

test('charts are read together, their lines at the same place, the candles too', { tag: ['@smoke'] }, async ({ page }) => {
  await open(page)
  const charts = demo(page, 'together').locator('svg[role="img"]')
  const box = await boxOf(charts.nth(1))
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.waitForTimeout(400)
  await expect(demo(page, 'together').locator('circle[data-read]')).toHaveCount(3)

  await page.goto('components/charts/chart-group')
  await arrived(page)
  const group = page.locator('#with-candles')
  const held = group.locator('svg[role="img"]')
  const under = await boxOf(held)
  await expect(group.locator('canvas').first()).toBeVisible()
  const said = group.locator('dl').first()
  const last = await said.textContent()
  await page.mouse.move(under.x + under.width * 0.5, under.y + under.height / 2)
  await expect(said).not.toHaveText(last!)
  // Still, it stays on that bar: led, the crosshair does not flicker.
  const changes = await said.evaluate(async (element) => {
    let count = 0
    const watched = new MutationObserver(() => count++)
    watched.observe(element, { subtree: true, childList: true, characterData: true })
    await new Promise((resolve) => setTimeout(resolve, 400))
    watched.disconnect()
    return count
  })
  expect(changes).toBe(0)
  const candles = await boxOf(group.locator('canvas').first())
  await page.mouse.move(candles.x + candles.width * 0.4, candles.y + 80)
  await expect(held.locator('circle')).toHaveCount(1)
})

test('a map’s links stay on its cards as they glide, and the card whose state changed is marked', { tag: ['@smoke'] }, async ({ page }) => {
  await openToFilm(page)
  const scene = demo(page, 'map')
  await boxOf(scene.locator('section'))
  await scene.getByRole('button', { name: 'Paris is lost' }).click()
  await expect(scene.locator('[data-landed]')).toHaveCount(1)
  // At each picture: how far the end of the link from Lyon is from the edge of Lyon's card, and where that card is.
  const read: { left: number; away: number }[] = []
  await film(page, scene.getByRole('button', { name: 'Lille takes its place' }), async () =>
    read.push(
      await scene.evaluate((root) => {
        const lyon = [...root.querySelectorAll('li')].find((each) => each.textContent?.includes('Lyon') && each.querySelector('.rounded-xl, .rounded-2xl'))!
        const card = lyon.getBoundingClientRect()
        const ends = [...root.querySelectorAll('svg line')].map((line) => {
          const matrix = (line as SVGLineElement).getScreenCTM()!
          return { x: Number(line.getAttribute('x1')) + matrix.e, y: Number(line.getAttribute('y1')) + matrix.f }
        })
        const away = Math.min(...ends.map((end) => Math.hypot(Math.max(card.left - end.x, 0, end.x - card.right), Math.max(card.top - end.y, 0, end.y - card.bottom))))
        return { left: Math.round(card.left), away }
      }),
    ),
  )
  expect(new Set(read.map((picture) => picture.left)).size).toBeGreaterThan(4)
  expect(Math.max(...read.map((picture) => picture.away))).toBeLessThan(9)
  await expect(scene.getByText('Paris', { exact: true })).toHaveCount(0)
})

test('a row removed closes up, and is back in its place, marked, once undone', { tag: ['@smoke'] }, async ({ page }) => {
  await open(page)
  const scene = demo(page, 'undo')
  await boxOf(scene.getByRole('table'))
  await scene.getByRole('button', { name: 'Remove Low stock' }).click()
  await expect(scene.getByRole('row')).toHaveCount(4)
  await expect(scene.getByRole('button', { name: 'Remove Refunds over €200' })).toBeFocused()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(scene.getByRole('row').nth(2)).toContainText('Low stock')
  await expect(scene.locator('tr[data-landed]')).toContainText('Low stock')
})

test('Enter held down on the button that removes a row removes that one alone', { tag: ['@smoke'] }, async ({ page }) => {
  await open(page)
  const scene = demo(page, 'undo')
  await boxOf(scene.getByRole('table'))
  await scene.getByRole('button', { name: 'Remove Late orders' }).focus()
  // The key goes on as long as it is down, the focus on the next row's button by then.
  for (let times = 0; times < 5; times++) await page.keyboard.down('Enter')
  await expect(scene.getByRole('button', { name: 'Remove Low stock' })).toBeFocused()
  await expect(scene.getByRole('row')).toHaveCount(4)
  await page.keyboard.up('Enter')
  await page.keyboard.press('Enter')
  await expect(scene.getByRole('row')).toHaveCount(3)
})

test('an item is dragged by its grip, the others making room, and settles; the keys do as much', { tag: ['@smoke'] }, async ({ page }) => {
  await open(page)
  const scene = demo(page, 'sort')
  const grip = scene.getByRole('button', { name: 'Move Orders' })
  const box = await boxOf(grip)
  await page.mouse.move(box.x + 10, box.y + 10)
  await page.mouse.down()
  await page.mouse.move(box.x + 10, box.y + 100, { steps: 8 })
  const held = scene.locator('li[data-held]')
  await expect(held).toHaveCount(1)
  const under = (await held.boundingBox())!
  // Under the hand: its row is a little taller than its grip.
  expect(Math.abs(under.y - (box.y + 90))).toBeLessThan(20)
  await page.mouse.up()
  await expect(held).toHaveCount(0)
  await expect(scene.getByText('In the table: Returns, Stock, Orders, Visits.')).toBeVisible()
  await grip.focus()
  await page.keyboard.press('Home')
  await expect(scene.getByText('In the table: Orders, Returns, Stock, Visits.')).toBeVisible()
  await expect(grip).toBeFocused()
})

test('a toast pushed far enough goes, one let go of too soon comes back, and its words can be selected', { tag: ['@smoke'] }, async ({ page }) => {
  await openToFilm(page)
  // There once its own way is over.
  await film(page, demo(page, 'sweep').getByRole('button', { name: 'Show an error' }), async () => {})
  const toast = page.getByRole('alert').locator('.shadow-elevated')
  await expect(toast).toBeVisible()
  const box = (await toast.boundingBox())!
  const grab = { x: box.x + 24, y: box.y + box.height - 8 }
  // Quicker than the page is drawn, then still: its words are not selected, which Safari would drag in its place the next time.
  await page.mouse.move(grab.x, grab.y)
  await page.mouse.down()
  await page.mouse.move(grab.x + 40, grab.y)
  await expect.poll(async () => (await toast.boundingBox())!.x).toBeGreaterThan(box.x + 25)
  // Still for a while, and drawn since: let go of at no speed, it is not thrown.
  await page.waitForTimeout(150)
  await page.evaluate(() => new Promise<void>((drawn) => requestAnimationFrame(() => requestAnimationFrame(() => drawn()))))
  await page.mouse.up()
  await expect.poll(async () => Math.abs((await toast.boundingBox())!.x - box.x)).toBeLessThan(1)
  expect(await selected(page)).toBe('')

  const words = (await toast.getByText('Code E-4417').boundingBox())!
  await page.mouse.move(words.x + 1, words.y + 8)
  await page.mouse.down()
  await page.mouse.move(words.x + 120, words.y + 8, { steps: 6 })
  await page.mouse.up()
  expect(await selected(page)).toContain('Code')

  await page.mouse.move(grab.x, grab.y)
  await page.mouse.down()
  await page.mouse.move(grab.x + 130, grab.y, { steps: 8 })
  await page.mouse.up()
  // Its time stands still under the pointer: gone, it was pushed away. On a slow machine, the few frames of it take a while.
  await expect(toast).toBeHidden()
})

test('text is followed to its end, let go of by scrolling up, and taken up again', { tag: ['@smoke'] }, async ({ page }) => {
  await page.clock.install()
  await open(page)
  const scene = demo(page, 'follow')
  const frame = scene.getByRole('region', { name: 'The conversation' })
  await boxOf(frame)
  const top = () => frame.evaluate((element) => element.scrollTop)
  const below = () => frame.evaluate((element) => element.scrollHeight - element.clientHeight - element.scrollTop)
  // Written from its first word: what the page opened with may have ended by now, and nothing is followed then.
  await scene.getByRole('button', { name: 'Ask it again' }).click()
  await expect.poll(top).toBe(0)
  await expect.poll(top, { intervals: [50] }).toBeGreaterThan(20)
  // Its next words come by the page's clock, moved by hand: on a slow machine too, the reader scrolls up before its end.
  await stopClock(page)
  await expect.poll(below).toBeLessThan(3)

  // It has just outgrown its frame: a line or two are all there is to scroll, and the reader is left there.
  await frame.hover()
  await page.mouse.wheel(0, -120)
  await expect.poll(top).toBe(0)
  while ((await below()) < 60) await page.clock.runFor(70)
  expect(await top()).toBe(0)
  const latest = frame.getByRole('button', { name: 'Latest' })
  await latest.click()
  await page.clock.resume()
  await expect.poll(below).toBeLessThan(3)
  await expect(latest).toBeHidden()
})

test('a step that gets shorter once done, a request of several lines: the view stays at the foot of what is followed', { tag: ['@smoke'] }, async ({ page }) => {
  await page.goto('components/ai/follow-end')
  await arrived(page)
  const scene = page.locator('[data-example="an-agent-at-work"]')
  const frame = scene.getByRole('region', { name: 'The assistant’s work' })
  const field = scene.getByRole('textbox', { name: 'Ask about the week' })
  const below = () => frame.evaluate((element) => element.scrollHeight - element.clientHeight - element.scrollTop)
  await boxOf(frame)
  await field.fill('And the week before?')
  await field.press('Enter')
  const stop = scene.getByRole('button', { name: 'Stop' })
  await expect(stop).toBeVisible()
  // Both are at their new height for a moment, to be measured: the browser moves the view up with it, not the reader.
  for (const line of ['What was late?', 'And why?', 'What came back?']) {
    await field.press('Shift+Enter')
    await page.keyboard.type(line, { delay: 40 })
  }
  await expect(stop).toBeHidden({ timeout: 15_000 })
  await expect.poll(below).toBeLessThan(3)
  await expect(frame.getByRole('button', { name: 'Latest' })).toHaveCount(0)

  // Stopped, it ends with all its other steps at once: the view goes with them as they glide in.
  await field.fill('Once more?')
  await field.press('Enter')
  await stop.click()
  // Once the steps of the question before are gone.
  const last = frame.getByText('11 returns, 19 the week before')
  await expect(last).toHaveCount(1)
  await expect(last).toBeInViewport()
  await expect.poll(below).toBeLessThan(3)
})

test('under reduced motion each is there at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page)
  const scene = demo(page, 'sort')
  await scene.getByRole('button', { name: 'Move Orders' }).focus()
  await page.keyboard.press('ArrowDown')
  const map = demo(page, 'map')
  await map.getByRole('button', { name: 'Paris is lost' }).click()
  await map.getByRole('button', { name: 'Lille takes its place' }).click()
  const moving = await page.evaluate(() =>
    document.getAnimations().filter((animation) =>
      ((animation.effect as KeyframeEffect).getKeyframes() ?? []).some((frame) => (frame.transform && frame.transform !== 'none') || (frame.translate && frame.translate !== 'none')),
    ).length,
  )
  expect(moving).toBe(0)
  expect(await map.locator('li[style*="translate"]').count()).toBe(0)
})
