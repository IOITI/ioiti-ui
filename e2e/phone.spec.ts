// The shell of a phone (AppShell's `phoneBar`), as only a browser lays it out: one bar at the foot of the page, above which
// stands whatever a page holds there, which gives its room up as the page is read, and which a finger draws up into the
// whole menu. The gallery's own shell has it. Its keys: keyboard.spec.ts.
import AxeBuilder from '@axe-core/playwright'
import type { Locator, Page } from '@playwright/test'

import { arrived, expect, inFrench, seesEveryFocus, settled, test } from './fixtures'

const PHONE = { width: 390, height: 844 }

/** The bar, as its surface is drawn: the box around the button that says where the page is. */
const surface = (page: Page) => page.getByRole('banner').locator('[data-slot=phone-bar]')
const where = (page: Page) => page.getByRole('banner').getByRole('button', { name: /^Navigation, / })
const menu = (page: Page) => page.getByRole('dialog', { name: 'Navigation' })

async function visit(page: Page, path: string): Promise<void> {
  await page.goto(path)
  await arrived(page)
}

async function boxOf(target: Locator) {
  const box = await target.boundingBox()
  if (!box) throw new Error('not drawn')
  return box
}

/** The bar's top edge, once it is still. */
async function barTop(page: Page): Promise<number> {
  await settled(page)
  return (await boxOf(surface(page))).y
}

/**
 * The bar at rest, what it holds drawn at its whole strength: the browser plays none of it, so has nothing of it to wait
 * for. The same height twice, read a moment apart.
 */
async function atRest(page: Page): Promise<void> {
  await settled(page)
  let last = ''
  const still = async () => {
    const before = last
    last = await surface(page).evaluate((frame) => {
      let strength = 1
      for (let part = frame.querySelector('[data-close]'); part && part !== frame; part = part.parentElement) strength *= Number(getComputedStyle(part).opacity)
      return `${frame.getBoundingClientRect().height} px, ${strength}`
    })
    return last === before && last.endsWith(', 1')
  }
  await expect.poll(still).toBe(true)
}

const bottom = async (target: Locator) => {
  const { y, height } = await boxOf(target)
  return y + height
}

/** How wide the page is: the window, less a scrollbar where one takes room (a phone's takes none). */
const widthOf = (page: Page) => page.evaluate(() => document.documentElement.clientWidth)

/** The page scrolled by a wheel over it. */
async function wheel(page: Page, by: number): Promise<void> {
  await page.mouse.move(195, 300)
  await page.mouse.wheel(0, by)
}

test.describe('the bar of a phone', () => {
  test.use({ viewport: PHONE })

  test('what sticks to the foot of a page, a message and the end of the page stand above it', { tag: ['@smoke'] }, async ({ page }) => {
    await visit(page, '/components/layout/save-bar')
    const failed = page.locator('[data-example="failed"]')
    const save = failed.getByRole('button', { name: 'Save', exact: true })
    await failed.getByLabel('Sender of the order emails').scrollIntoViewIfNeeded()
    await expect(save).toBeVisible()
    await expect.poll(async () => (await barTop(page)) - (await bottom(save))).toBeGreaterThan(16)

    // The end of the page, over the bar and not under it.
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
    const last = await page.getByRole('main').evaluate((element) => {
      const ends = [...element.querySelectorAll('a, button, p, td, code')].map((each) => each.getBoundingClientRect()).filter((box) => box.height)
      return Math.max(...ends.map((box) => box.bottom))
    })
    expect(last).toBeLessThanOrEqual(await barTop(page))

    await visit(page, '/components/feedback/toast-provider')
    await page.locator('[data-example="variants"]').getByRole('button').first().click()
    const toast = page.getByRole('status').locator('.shadow-elevated')
    await expect(toast).toBeVisible()
    await expect.poll(async () => (await barTop(page)) - (await bottom(toast))).toBeGreaterThan(8)
  })

  test('a message stands above what is written at the foot of the page, one line of it or eight', { tag: ['@smoke'] }, async ({ page }) => {
    await visit(page, '/components/feedback/toast-provider')
    // What went wrong stays 8 s, through the change of page: the field comes under it.
    await page.locator('[data-example="variants"]').getByRole('button', { name: 'Danger' }).click()
    const message = page.getByRole('alert').locator('.shadow-elevated')
    await expect(message).toBeVisible()
    await message.hover()
    await page.evaluate(() => {
      history.pushState(null, '', location.pathname.replace('feedback/toast-provider', 'ai/prompt-composer'))
      dispatchEvent(new PopStateEvent('popstate'))
    })
    const field = page.getByRole('textbox', { name: 'Ask about the orders' })
    await field.evaluate((element) => {
      const { bottom } = element.getBoundingClientRect()
      window.scrollBy({ top: bottom + 60 - (innerHeight - 90), behavior: 'instant' })
    })
    const above = async () => (await boxOf(field)).y - (await bottom(message))
    await expect.poll(above).toBeGreaterThan(8)
    await field.fill(Array.from({ length: 8 }, (_, line) => `Line ${line + 1}`).join('\n'))
    await field.evaluate((element) => element.scrollIntoView({ block: 'end', behavior: 'instant' }))
    await expect.poll(async () => (await boxOf(field)).height).toBeGreaterThan(150)
    await expect.poll(above).toBeGreaterThan(8)
    // Send is under the finger, not under the message.
    const send = page.locator('[data-example="sending"]').getByRole('button', { name: 'Send' }).first()
    await send.click({ trial: true })
  })

  test('a message has the width of the window for its words, none of them cut', { tag: ['@smoke'] }, async ({ page }) => {
    await visit(page, '/components/feedback/undo-toast')
    await page.getByRole('button', { name: 'Remove two files' }).click()
    const message = page.getByRole('status').locator('.shadow-elevated')
    const words = message.getByText('Removed for good in a few seconds')
    await expect(words).toBeVisible()
    await settled(page)
    expect(await words.evaluate((element) => element.scrollHeight - element.clientHeight)).toBeLessThan(2)
    // As far from one side as from the other.
    const { x, width } = await boxOf(message)
    expect(x).toBeGreaterThan(8)
    expect(Math.abs((await widthOf(page)) - x - width - x)).toBeLessThan(2)
  })

  test('a page read down gets its room back: the bar closes around its name, whole again a little way up', { tag: ['@smoke'] }, async ({ page }) => {
    await visit(page, '/components')
    const width = async () => Math.round((await boxOf(surface(page))).width)
    // As wide as the page, 16 px from each side.
    expect(await width()).toBe((await widthOf(page)) - 32)
    // What the first moment of a page scrolls is no reading: a part its address names, a page come back to.
    await page.waitForTimeout(600)
    await wheel(page, 600)
    await expect.poll(width).toBeLessThan(300)
    await expect(where(page)).toBeVisible()
    await wheel(page, -60)
    await expect.poll(width).toBe((await widthOf(page)) - 32)
  })

  test('it closes so once its menu was opened and closed by a press, whatever the browser says of the focus it has back', async ({ page }) => {
    await seesEveryFocus(page)
    await visit(page, '/components')
    const width = async () => Math.round((await boxOf(surface(page))).width)
    await where(page).click()
    await expect(menu(page)).toBeVisible()
    await atRest(page)
    await menu(page).getByRole('button', { name: 'Close navigation' }).click()
    await expect(menu(page)).toBeHidden()
    await expect(where(page)).toBeFocused()
    await atRest(page)
    await wheel(page, 600)
    await expect.poll(width).toBeLessThan(300)
    // The keys in it, it is whole.
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Tab')
    await expect.poll(width).toBe((await widthOf(page)) - 32)
  })

  test('held sideways, the whole of the menu is reached, its foot too', { tag: ['@smoke'] }, async ({ page }) => {
    await page.setViewportSize({ width: 740, height: 360 })
    await visit(page, '/frame/shell/app-shell/on-a-phone')
    await where(page).click()
    await expect(menu(page)).toBeVisible()
    await atRest(page)
    const [frame, foot] = [await boxOf(menu(page)), menu(page).getByRole('button', { name: 'Sign out' })]
    expect(frame.y).toBeGreaterThanOrEqual(0)
    expect(frame.y + frame.height).toBeLessThanOrEqual(360)
    await foot.scrollIntoViewIfNeeded()
    expect(await bottom(foot)).toBeLessThanOrEqual(await bottom(menu(page)))
    await foot.click()
    await expect(page.getByText('Signed out')).toBeVisible()
  })

  test('a panel made large is over it, and its shade too', async ({ page }) => {
    await visit(page, '/components/layout/panel')
    const { x, y, width, height } = await boxOf(surface(page))
    /** What is drawn where the bar is, from the nearest: the panel, the shade of the page, the bar. */
    const there = () =>
      page.evaluate(
        ([left, top]) => {
          const parts = document.elementsFromPoint(left, top)
          const at = (selector: string) => parts.findIndex((part) => part.closest(selector) !== null)
          return { panel: at('[data-over]'), shade: parts.findIndex((part) => getComputedStyle(part).position === 'fixed' && !part.matches('[data-over]')), bar: at('[data-slot=phone-bar]') }
        },
        [x + width / 2, y + height / 2],
      )
    expect(await there()).toMatchObject({ panel: -1, bar: 0 })
    await page.getByRole('button', { name: 'Enlarge Orders a day' }).click()
    await expect(page.getByRole('dialog', { name: 'Orders a day' })).toBeVisible()
    await settled(page)
    const { panel, shade, bar } = await there()
    expect(panel).toBe(0)
    expect(shade).toBeGreaterThan(panel)
    expect(bar).toBeGreaterThan(shade)

    await page.keyboard.press('Escape')
    await expect.poll(there).toMatchObject({ panel: -1, bar: 0 })
  })

  test('a panel’s own button stays beside its title, where its description takes the whole width', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await visit(page, '/components/layout/panel')
    const button = await boxOf(page.getByRole('button', { name: 'Enlarge Orders a day' }))
    expect(button.y).toBeLessThan(await bottom(page.getByRole('heading', { name: 'Orders a day' })))
  })

  test('with motion reduced, it opens where it is, and only fades', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await visit(page, '/components')
    // How tall it is drawn, at each frame as it opens: a bar, then whole, and nothing between.
    const heights = await page.evaluate(async () => {
      const bar = document.querySelector<HTMLElement>('[data-slot=phone-bar]')!
      const seen = new Set([bar.offsetHeight])
      bar.querySelector<HTMLElement>('button[aria-haspopup=dialog]')!.click()
      for (let frame = 0; frame < 40; frame++) {
        await new Promise(requestAnimationFrame)
        seen.add(bar.offsetHeight)
      }
      return [...seen]
    })
    expect(heights).toHaveLength(2)
  })

  for (const scheme of ['light', 'dark'] as const) {
    test(`nothing axe finds in ${scheme}: closed, the menu open, a panel open`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme })
      await visit(page, '/frame/shell/app-shell/on-a-phone')
      const finds = async () => {
        await settled(page)
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
        return violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`)
      }
      expect(await finds()).toEqual([])
      await where(page).click()
      await expect(menu(page)).toBeVisible()
      await atRest(page)
      expect(await finds()).toEqual([])
      await page.keyboard.press('Escape')
      await expect(menu(page)).toBeHidden()
      await page.getByRole('button', { name: /unread notifications/ }).click()
      await expect(page.getByRole('dialog', { name: 'Notifications' })).toBeVisible()
      await atRest(page)
      expect(await finds()).toEqual([])
    })
  }

  test('in French, the menu and the bar say where one is', async ({ page }) => {
    await inFrench(page)
    await visit(page, '/frame/shell/app-shell/on-a-phone')
    await page.getByRole('button', { name: /^Navigation, / }).click()
    await expect(menu(page).getByRole('button', { name: 'Aller à une page…' })).toBeVisible()
    await expect(menu(page).getByRole('button', { name: 'Fermer la navigation' })).toBeVisible()
  })
})

/** How far down the window is. */
const down = (page: Page) => page.evaluate(() => window.scrollY)

test.describe('a phone’s page, as large as its screen', () => {
  test.use({ viewport: PHONE })

  /**
   * What Safari finds along an edge of the window, 4 px from it, and takes the colour of to fill the place of the clock, or of its
   * own bar, in place of the page: the nearest thing fixed or sticky there as wide as nine tenths of the window, whatever it
   * lets through (WebKit's LocalFrameView::fixedContainerEdges).
   */
  const alongTheEdges = (page: Page) =>
    page.evaluate(() => {
      const all = document.createElement('style')
      all.textContent = '* { pointer-events: auto !important }'
      document.head.append(all)
      const found = [4, window.innerHeight - 4].map((y) => {
        for (let part = document.elementFromPoint(window.innerWidth / 2, y); part; part = part.parentElement) {
          if (/fixed|sticky/.test(getComputedStyle(part).position) && part.getBoundingClientRect().width >= window.innerWidth * 0.9) return part.outerHTML.slice(0, 120)
        }
        return null
      })
      all.remove()
      return found
    })

  test('is what the window scrolls, nothing fixed along its edges, whatever is read of it', { tag: ['@smoke'] }, async ({ page }) => {
    await visit(page, '/patterns/dashboard')
    expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)).toBeGreaterThan(400)
    expect(await alongTheEdges(page)).toEqual([null, null])
    await wheel(page, 500)
    await expect.poll(() => down(page)).toBeGreaterThan(400)
    expect(await alongTheEdges(page)).toEqual([null, null])
    // Nor is the window wider than the page.
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await widthOf(page))
  })

  test('opens at its top, and is come back to where it was left', { tag: ['@smoke'] }, async ({ page }) => {
    await visit(page, '/components')
    await page.waitForTimeout(600)
    await wheel(page, 700)
    await expect.poll(() => down(page)).toBe(700)
    await where(page).click()
    await expect(menu(page)).toBeVisible()
    await atRest(page)
    await menu(page).getByRole('link', { name: 'Forms', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Forms' })).toBeVisible()
    await expect.poll(() => down(page)).toBe(0)
    await page.goBack()
    await expect(page.getByRole('heading', { level: 1, name: 'Forms' })).toHaveCount(0)
    await expect.poll(() => down(page)).toBe(700)
  })

  test('holds still under the menu, and goes on once it is closed', { tag: ['@smoke'] }, async ({ page }) => {
    await visit(page, '/components')
    await wheel(page, 300)
    await expect.poll(() => down(page)).toBe(300)
    await where(page).click()
    await expect(menu(page)).toBeVisible()
    await atRest(page)
    await page.mouse.move(195, 40)
    await page.mouse.wheel(0, 400)
    await page.waitForTimeout(200)
    expect(await down(page)).toBe(300)
    // The search opened from it holds it in its turn, and lets it go.
    await menu(page).getByRole('button', { name: 'Go to a page…' }).click()
    await expect(page.getByRole('dialog', { name: 'Go to a page' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await wheel(page, 200)
    await expect.poll(() => down(page)).toBe(500)
  })

  test('a part its address names stops in sight, and the contents of a page follow it', { tag: ['@smoke'] }, async ({ page }) => {
    await visit(page, '/components/layout/panel#props')
    const part = page.locator('#props')
    await expect.poll(async () => Math.round((await boxOf(part)).y)).toBeLessThan(120)
    expect((await boxOf(part)).y).toBeGreaterThan(0)
    const read = page.getByRole('navigation', { name: 'On this page' }).locator('[aria-current=location]')
    await expect(read).toContainText('Props')
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await expect(read).toContainText('Title, description, action')
  })

  test('the ground of a look goes past the window, under the clock and the browser’s bar', async ({ page }) => {
    await visit(page, '/patterns/dashboard')
    const grounds = await page.evaluate(() => {
      document.documentElement.dataset.material = 'print'
      return ['::before', '::after'].map((layer) => {
        const { top, bottom, position } = getComputedStyle(document.body, layer)
        return [position, top, bottom]
      })
    })
    expect(grounds).toEqual([['fixed', '-160px', '-160px'], ['fixed', '-160px', '-160px']])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await widthOf(page))
  })
})

test.describe('by a finger', () => {
  test.use({ viewport: PHONE, hasTouch: true, isMobile: true })
  test.skip(({ browserName }) => browserName !== 'chromium', 'a finger is Chromium’s protocol')

  test('it is drawn up into the menu, which goes back down with it', async ({ page }) => {
    await visit(page, '/components')
    const client = await page.context().newCDPSession(page)
    const drag = async (x: number, from: number, to: number) => {
      const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', points: { x: number; y: number }[]) => client.send('Input.dispatchTouchEvent', { type, touchPoints: points })
      await send('touchStart', [{ x, y: from }])
      for (let step = 1; step <= 10; step++) {
        await send('touchMove', [{ x, y: from + ((to - from) * step) / 10 }])
        await page.waitForTimeout(16)
      }
      await send('touchEnd', [])
    }
    const bar = await boxOf(surface(page))
    await drag(195, bar.y + bar.height / 2, bar.y - 300)
    await expect(menu(page)).toBeVisible()
    await atRest(page)

    const whole = await boxOf(menu(page))
    // By its head, the application's name.
    await drag(120, whole.y + 28, whole.y + 400)
    await expect(menu(page)).toBeHidden()
    await expect(where(page)).toBeVisible()
  })
})
