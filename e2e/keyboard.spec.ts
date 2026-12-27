// The keyboard's journeys through the gallery's own pages, in a real browser: what jsdom cannot hold. It has no
// layout (a link shown once it has the focus, a thumb dragged along its track), no order of the focus through what is
// drawn in document.body (a list, a menu, a dialog, the drawer), no pointer that crosses from a control onto its hint.
// Each journey is a component's, on its page, in one of its examples (`[data-example]`), by real keys and a real mouse.
// The pages and journeys tagged @smoke run in Firefox and WebKit too.
import type { Locator, Page } from '@playwright/test'

import { arrived, expect, seesEveryFocus, tabKeys, test } from './fixtures'

/** A page of the gallery, once it has arrived. */
async function visit(page: Page, path: string): Promise<void> {
  await page.goto(path)
  await arrived(page)
}

/** One of the examples of a component's page, as the gallery draws it. */
function example(page: Page, id: string): Locator {
  return page.locator(`[data-example="${id}"]`)
}

/**
 * The key a shortcut's `mod` is in the page: ⌘ where it reads an Apple computer, Ctrl elsewhere. Read as the package
 * reads it (lib/keys.ts: the browser's platform, not the system's): a device's user agent sets it, and Chrome's
 * desktop device says Windows, on a Mac too.
 */
async function mod(page: Page): Promise<'Meta' | 'Control'> {
  const apple = await page.evaluate(() => {
    const platform = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ?? navigator.platform
    return /mac|iphone|ipad|ipod/i.test(platform)
  })
  return apple ? 'Meta' : 'Control'
}

/** The words of the option a combobox's keys are on (its aria-activedescendant), the focus staying where it is. */
function activeOption(control: Locator): Promise<string> {
  return control.evaluate((element) => {
    const id = element.getAttribute('aria-activedescendant')
    return (id ? element.ownerDocument.getElementById(id)?.textContent : null) ?? ''
  })
}

/** Whether the focus is in a layer (on it, or on what it holds). */
function holdsFocus(layer: Locator): Promise<boolean> {
  return layer.evaluate((element) => element.contains(element.ownerDocument.activeElement))
}

/** The stops of the keyboard in a layer: what Tab reaches there. */
function stopsIn(layer: Locator): Promise<number> {
  return layer.evaluate(
    (element) =>
      Array.from(element.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, [tabindex]')).filter(
        (each) => each.tabIndex >= 0 && !each.matches(':disabled') && each.getClientRects().length > 0,
      ).length,
  )
}

/** Tab (or Shift+Tab: `key`) pressed round the layer and once more: the focus never leaves it. */
async function tabsStayIn(page: Page, layer: Locator, key: string): Promise<void> {
  const presses = (await stopsIn(layer)) + 1
  for (let press = 1; press <= presses; press++) {
    await page.keyboard.press(key)
    await expect.poll(() => holdsFocus(layer), { message: `the focus in the layer, ${key} pressed ${press} times` }).toBe(true)
  }
}

/**
 * Where a layer is once it has come to rest: the same box two frames running. Its entrance is drawn by a script
 * (framer-motion's springs), which the page's animations do not list.
 */
async function restingBox(locator: Locator): Promise<{ x: number; y: number; width: number; height: number }> {
  await expect
    .poll(() =>
      locator.evaluate(
        (element) =>
          new Promise<boolean>((resolve) => {
            const before = element.getBoundingClientRect()
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                const after = element.getBoundingClientRect()
                resolve(before.x === after.x && before.y === after.y && before.width === after.width && before.height === after.height)
              }),
            )
          }),
      ),
    )
    .toBe(true)
  const box = await locator.boundingBox()
  if (!box) throw new Error(`${locator} is not drawn`)
  return box
}

/**
 * Whether what is shown stays so, frame after frame, for `ms`: not taken away, not fading out. A hint that should
 * close would have done so well within it (its grace is 120 ms).
 */
function staysShown(locator: Locator, ms: number): Promise<boolean> {
  return locator.evaluate(
    (element, duration) =>
      new Promise<boolean>((resolve) => {
        const end = performance.now() + duration
        const frame = () => {
          if (!element.isConnected || Number(getComputedStyle(element).opacity) < 0.9) return resolve(false)
          if (performance.now() >= end) return resolve(true)
          requestAnimationFrame(frame)
        }
        frame()
      }),
    ms,
  )
}

test.describe('the shell', () => {
  test('Tab from the top of a page reaches "Skip to the page" first, shown; Enter moves the focus to the page', { tag: ['@smoke'] }, async ({ page, browserName }) => {
    const { next } = tabKeys(browserName)
    await visit(page, '/components/choices/select-menu')
    await page.keyboard.press(next)
    const skip = page.getByRole('link', { name: 'Skip to the page' })
    await expect(skip).toBeFocused()
    // Out of sight until it has the focus (sr-only), then drawn over the page.
    expect((await skip.boundingBox())?.width ?? 0).toBeGreaterThan(40)

    await page.keyboard.press('Enter')
    const main = page.getByRole('main')
    await expect(main).toBeFocused()
    // The address takes no fragment: a router's guard has nothing to judge.
    expect(new URL(page.url()).hash).toBe('')
    // The next stop is in the page, past the menu.
    await page.keyboard.press(next)
    await expect.poll(() => main.evaluate((element) => element.contains(document.activeElement) && element !== document.activeElement)).toBe(true)
  })

  test('⌘K (Ctrl+K elsewhere) opens the search: a component’s name and Enter go to its page', async ({ page }) => {
    await visit(page, '/')
    await page.keyboard.press(`${await mod(page)}+k`)
    const search = page.getByRole('dialog', { name: 'Go to a page' })
    await expect(search).toBeVisible()
    const field = search.getByRole('combobox', { name: 'Search' })
    await expect(field).toBeFocused()

    await page.keyboard.type('SelectMenu')
    await expect.poll(() => activeOption(field)).toMatch(/^SelectMenu/)
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/components\/choices\/select-menu$/)
    await expect(page.getByRole('heading', { level: 1, name: 'SelectMenu' })).toBeVisible()
    await expect(search).toBeHidden()
  })

  test('Escape closes the search, and gives the focus back to what had it', async ({ page, browserName }) => {
    const { next, back } = tabKeys(browserName)
    await visit(page, '/')
    const button = page.getByRole('button', { name: 'Go to a page' })
    await button.focus()
    await page.keyboard.press(`${await mod(page)}+k`)
    const search = page.getByRole('dialog', { name: 'Go to a page' })
    await expect(search.getByRole('combobox', { name: 'Search' })).toBeFocused()
    await page.keyboard.type('slider')
    // A dialog over the page: Tab goes round what it holds.
    await tabsStayIn(page, search, next)
    await tabsStayIn(page, search, back)

    await page.keyboard.press('Escape')
    await expect(search).toBeHidden()
    await expect(button).toBeFocused()
    expect(new URL(page.url()).pathname).toBe('/')
  })

  test('the sidebar’s drawer at a phone’s width: its button opens it, the focus on the page shown, Tab stays in, Escape gives it back', { tag: ['@smoke'] }, async ({ page, browserName }) => {
    const { next, back } = tabKeys(browserName)
    await page.setViewportSize({ width: 375, height: 800 })
    // A shell without `phoneBar`: the gallery's own has the bar (below).
    await visit(page, '/frame/shell/app-shell/in-a-box')
    const button = page.getByRole('button', { name: 'Open navigation' })
    await button.focus()
    await page.keyboard.press('Enter')
    const drawer = page.getByRole('dialog', { name: 'Navigation' })
    await expect(drawer).toBeVisible()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    // Where the reader is: the page shown, in the menu.
    await expect(drawer.getByRole('link', { name: /^Orders/ })).toBeFocused()

    await tabsStayIn(page, drawer, next)
    await tabsStayIn(page, drawer, back)

    await page.keyboard.press('Escape')
    await expect(drawer).toBeHidden()
    await expect(button).toBeFocused()
    await expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  test('the bar of a phone: its name opens the menu on the page shown, Tab stays in, Escape gives the focus back; what opens from it opens in it', { tag: ['@smoke'] }, async ({ page, browserName }) => {
    const { next, back } = tabKeys(browserName)
    await page.setViewportSize({ width: 375, height: 800 })
    await visit(page, '/frame/shell/app-shell/on-a-phone')
    const bar = page.getByRole('banner')
    const where = bar.getByRole('button', { name: /^Navigation, / })
    await where.focus()
    await page.keyboard.press('Enter')
    const menu = page.getByRole('dialog', { name: 'Navigation' })
    await expect(menu).toBeVisible()
    await expect(menu.getByRole('link', { name: /^Orders/ })).toBeFocused()
    await tabsStayIn(page, menu, next)
    await tabsStayIn(page, menu, back)
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(where).toBeFocused()

    const bell = bar.getByRole('button', { name: /unread notifications/ })
    await bell.focus()
    await page.keyboard.press('Enter')
    const list = page.getByRole('dialog', { name: 'Notifications' })
    await expect(list).toBeVisible()
    await expect.poll(() => holdsFocus(list)).toBe(true)
    await tabsStayIn(page, list, next)
    await page.keyboard.press('Escape')
    await expect(list).toBeHidden()
    await expect(bell).toBeFocused()

    // A wide window has its sidebar and its top bar.
    await page.setViewportSize({ width: 1280, height: 800 })
    await expect(where).toHaveCount(0)
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible()
  })
})

test.describe('choosing from a list', () => {
  test('SelectMenu: the focus stays on its button; ArrowDown opens, the arrows and a letter move, Enter chooses, Escape changes nothing', { tag: ['@smoke'] }, async ({ page }) => {
    await visit(page, '/components/choices/select-menu')
    const plan = example(page, 'plan')
    const select = plan.getByRole('combobox', { name: 'Plan' })
    const list = page.getByRole('listbox', { name: 'Plan' })
    await select.focus()

    await page.keyboard.press('ArrowDown')
    await expect(list).toBeVisible()
    await expect(select).toHaveAttribute('aria-expanded', 'true')
    // Opened on the value it has.
    await expect.poll(() => activeOption(select)).toMatch(/^Team/)
    await expect(select).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await expect.poll(() => activeOption(select)).toMatch(/^Solo/)
    // The last option it can choose: Company cannot be.
    await page.keyboard.press('End')
    await expect.poll(() => activeOption(select)).toMatch(/^Team/)
    await page.keyboard.press('s')
    await expect.poll(() => activeOption(select)).toMatch(/^Solo/)
    await expect(select).toBeFocused()

    await page.keyboard.press('Enter')
    await expect(list).toBeHidden()
    await expect(select).toHaveText('Solo')
    await expect(plan.getByText('Plan: Solo.')).toBeVisible()
    await expect(select).toBeFocused()

    await page.keyboard.press('ArrowDown')
    await expect.poll(() => activeOption(select)).toMatch(/^Solo/)
    await page.keyboard.press('ArrowDown')
    await expect.poll(() => activeOption(select)).toMatch(/^Team/)
    await page.keyboard.press('Escape')
    await expect(list).toBeHidden()
    await expect(select).toHaveText('Solo')
    await expect(select).toBeFocused()
  })

  test('Combobox: opened from its button, typed into, chosen with the keys; the focus back on its button', async ({ page }) => {
    await visit(page, '/components/forms/combobox')
    const countries = example(page, 'countries')
    const trigger = countries.getByRole('combobox', { name: 'Country of delivery' })
    const list = page.getByRole('listbox', { name: 'Country of delivery' })
    // Its own field, in the list's layer: the button is a combobox of that name too.
    const search = page.getByPlaceholder('Search…', { exact: true })
    await trigger.focus()

    await page.keyboard.press('ArrowDown')
    await expect(list).toBeVisible()
    await expect(search).toBeFocused()
    await page.keyboard.type('an')
    await expect(list.getByRole('option')).toHaveText([/^France/, /^Germany/, /^Ireland/, /^Netherlands/])
    await expect.poll(() => activeOption(search)).toMatch(/^France/)
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await expect.poll(() => activeOption(search)).toMatch(/^Ireland/)
    await page.keyboard.press('End')
    await expect.poll(() => activeOption(search)).toMatch(/^Netherlands/)
    await page.keyboard.press('ArrowUp')
    await expect.poll(() => activeOption(search)).toMatch(/^Ireland/)

    await page.keyboard.press('Enter')
    await expect(list).toBeHidden()
    await expect(trigger).toBeFocused()
    await expect(trigger).toHaveText('Ireland')
    await expect(countries.getByText('Chosen: Ireland (ie).')).toBeVisible()

    // Escape: closed, nothing chosen, the focus back on the button.
    await page.keyboard.press('ArrowDown')
    await expect(search).toBeFocused()
    await page.keyboard.type('spa')
    await page.keyboard.press('Escape')
    await expect(list).toBeHidden()
    await expect(trigger).toBeFocused()
    await expect(trigger).toHaveText('Ireland')
  })

  test('MultiSelect: typed into, ticked with the keys, the focus kept in its field; Escape closes, Backspace removes the last', async ({ page }) => {
    await visit(page, '/components/choices/multi-select')
    const customers = example(page, 'customers')
    const field = customers.getByRole('combobox', { name: 'Customers' })
    await field.focus()
    await expect(field).toHaveAttribute('aria-expanded', 'true')
    const list = page.locator(`[id="${await field.getAttribute('aria-controls')}"]`)

    await page.keyboard.type('o')
    await expect(list.getByRole('option')).toHaveText([/^Atelier Brun/, /^Nord Logistique/, /^Vega Studio/, /^Lumen & Co/, /^Maison Ancienne/])
    await expect.poll(() => activeOption(field)).toMatch(/^Atelier Brun/)
    for (let step = 0; step < 3; step++) await page.keyboard.press('ArrowDown')
    await expect.poll(() => activeOption(field)).toMatch(/^Lumen & Co/)
    await page.keyboard.press('Enter')
    await expect(list.getByRole('option', { name: /^Lumen & Co/ })).toHaveAttribute('aria-selected', 'true')
    await expect(customers.getByText('Chosen: Atelier Brun, Acme, Vega Studio, Lumen & Co.')).toBeVisible()
    await expect(field).toBeFocused()

    // Escape closes the list, then clears what was typed; the focus stays.
    await page.keyboard.press('Escape')
    await expect(field).toHaveAttribute('aria-expanded', 'false')
    await expect(field).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(field).toHaveValue('')
    await page.keyboard.press('Backspace')
    await expect(customers.getByText('Chosen: Atelier Brun, Acme, Vega Studio.')).toBeVisible()
    await expect(field).toBeFocused()
  })

  test('DropdownMenu: the arrows round it, Home and End, letters typed, a sub-menu; Escape back on its button', async ({ page }) => {
    await visit(page, '/components/overlays/dropdown-menu')
    const trigger = example(page, 'actions').getByRole('button', { name: 'Actions', exact: true })
    const menu = page.getByRole('menu', { name: 'Actions on order IT-1042' })
    const item = (name: string) => menu.getByRole('menuitem', { name })
    await trigger.focus()

    await page.keyboard.press('ArrowDown')
    await expect(menu).toBeVisible()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(item('Edit')).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(item('Duplicate')).toBeFocused()
    await page.keyboard.press('End')
    await expect(item('Delete')).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(item('Edit')).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await expect(item('Delete')).toBeFocused()
    await page.keyboard.press('Home')
    await expect(item('Edit')).toBeFocused()
    await page.keyboard.type('ex')
    await expect(item('Export')).toBeFocused()

    // Its sub-menu takes the menu's place, its first item focused; back (its first row, named as the menu it is,
    // gone), on the item that opened it.
    await page.keyboard.press('ArrowRight')
    await expect(item('As CSV')).toBeFocused()
    await page.keyboard.press('ArrowLeft')
    await expect(item('Export')).toHaveCount(1)
    await expect(item('Export')).toHaveAttribute('aria-haspopup', 'menu')
    await expect(item('Export')).toBeFocused()

    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(trigger).toBeFocused()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  test('DatePicker: its calendar moved by the arrows, a day and a week; Enter chooses; Escape closes', async ({ page }) => {
    await visit(page, '/components/dates/date-picker')
    const day = example(page, 'day')
    const due = day.getByRole('button', { name: /^Due on/ })
    const calendar = page.getByRole('dialog', { name: 'Choose date' })
    // A day of the calendar, by the date it says (data-date: year-month-day, unpadded).
    const date = (iso: string) => calendar.locator(`[data-date="${iso}"]`)
    await due.focus()

    await page.keyboard.press('Enter')
    await expect(calendar).toBeVisible()
    // The focus on the day chosen.
    await expect(date('2026-11-20')).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(date('2026-11-21')).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(date('2026-11-28')).toBeFocused()
    await page.keyboard.press('ArrowLeft')
    await expect(date('2026-11-27')).toBeFocused()
    // A week on, into the next month: the grid turns to it.
    await page.keyboard.press('ArrowDown')
    await expect(date('2026-12-4')).toBeFocused()
    await expect(calendar.getByRole('grid')).toHaveAccessibleName('December 2026')

    await page.keyboard.press('Enter')
    await expect(calendar).toBeHidden()
    await expect(due).toBeFocused()
    await expect(due).toContainText('4 Dec 2026')
    await expect(day.getByText(/Due on 2026-12-04/)).toBeVisible()

    // Escape: closed, nothing chosen, the focus back on its button.
    await page.keyboard.press('Enter')
    await expect(date('2026-12-4')).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await expect(date('2026-11-27')).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(calendar).toBeHidden()
    await expect(due).toBeFocused()
    await expect(due).toContainText('4 Dec 2026')
  })
})

test.describe('values along a scale', () => {
  test('Slider: the arrows, Home and End change the value it says', async ({ page }) => {
    await visit(page, '/components/choices/slider')
    const risk = example(page, 'levels').getByRole('slider', { name: 'Risk per order' })
    await risk.focus()
    await expect(risk).toHaveAttribute('aria-valuetext', '1.5%')

    await page.keyboard.press('ArrowRight')
    await expect(risk).toHaveAttribute('aria-valuetext', '2.0%')
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ArrowLeft')
    await expect(risk).toHaveAttribute('aria-valuetext', '1.0%')
    await page.keyboard.press('End')
    await expect(risk).toHaveAttribute('aria-valuetext', '5.0%')
    await page.keyboard.press('ArrowUp')
    await expect(risk).toHaveAttribute('aria-valuetext', '5.0%')
    await page.keyboard.press('Home')
    await expect(risk).toHaveAttribute('aria-valuetext', '0.0%')
  })

  test('RangeSlider: each thumb its keys, neither past the other', async ({ page, browserName }) => {
    const { next } = tabKeys(browserName)
    await visit(page, '/components/choices/slider')
    const range = example(page, 'range')
    const from = range.getByRole('slider', { name: 'Price, from' })
    const to = range.getByRole('slider', { name: 'Price, to' })
    await from.focus()

    await page.keyboard.press('ArrowRight')
    await expect(from).toHaveAttribute('aria-valuetext', '25 €')
    // Stopped by the other thumb.
    await page.keyboard.press('End')
    await expect(from).toHaveAttribute('aria-valuetext', '80 €')
    await page.keyboard.press('ArrowLeft')
    await expect(from).toHaveAttribute('aria-valuetext', '75 €')

    await page.keyboard.press(next)
    await expect(to).toBeFocused()
    await page.keyboard.press('Home')
    await expect(to).toHaveAttribute('aria-valuetext', '75 €')
    await page.keyboard.press('End')
    await expect(to).toHaveAttribute('aria-valuetext', '150 €')
    await expect(range.getByText('Items from 75 € to 150 €.')).toBeVisible()
  })

  test('Playback: the arrows go from point to point of its chart, Page Down a tenth, Home and End to the ends; Space plays and pauses', async ({ page }) => {
    await visit(page, '/components/charts/chart-group')
    const played = example(page, 'a-day-played')
    const handle = played.getByRole('slider', { name: 'Moment' })
    const says = (words: string) => expect(handle).toHaveAttribute('aria-valuetext', words)
    await handle.focus()
    await says('17:00')
    await page.keyboard.press('ArrowLeft')
    await says('16:50')
    await page.keyboard.press('PageDown')
    await says('15:56')
    await page.keyboard.press('ArrowUp')
    await says('16:00')
    await expect(played.locator('tr[data-lit]')).toHaveText([/Airport/])
    await page.keyboard.press('Home')
    await says('08:00')
    await expect(played.getByText('so far, of 155')).toBeVisible()

    await page.keyboard.press(' ')
    await expect(played.getByRole('button', { name: 'Pause' })).toBeVisible()
    // Nothing is said as it plays: where it is, once it is paused.
    await page.waitForTimeout(700)
    await says('08:00')
    await page.keyboard.press(' ')
    await expect(played.getByRole('button', { name: 'Play' })).toBeVisible()
    await expect(handle).toHaveAttribute('aria-valuetext', /^08:(?!00)\d\d$/)
    await expect(handle).toBeFocused()
    await page.keyboard.press('End')
    await says('17:00')
    await expect(played.getByText('all day')).toBeVisible()
  })

  test('LineChart: the edges of its overview’s window go by the arrows, a tenth and to the end, both with Shift; the chart is told as the key is let go of', async ({ page, browserName }) => {
    const { next } = tabKeys(browserName)
    await visit(page, '/components/charts/line-chart')
    const chart = example(page, 'overview')
    const from = chart.getByRole('slider', { name: 'Stretch shown, from' })
    const to = chart.getByRole('slider', { name: 'Stretch shown, to' })
    const caption = chart.locator('caption')
    await expect(caption).toHaveText('Delay of an answer. From 12 Oct 2026, 13:00 to 12 Oct 2026, 16:00')
    await from.focus()
    await page.keyboard.down('ArrowRight')
    await expect(from).toHaveAttribute('aria-valuetext', '12 Oct 2026, 13:01')
    await page.keyboard.up('ArrowRight')
    await expect(caption).toHaveText('Delay of an answer. From 12 Oct 2026, 13:01 to 12 Oct 2026, 16:00')
    await page.keyboard.press('PageDown')
    await expect(from).toHaveAttribute('aria-valuetext', '12 Oct 2026, 10:37')
    await page.keyboard.press(next)
    await expect(to).toBeFocused()
    await page.keyboard.press('Shift+ArrowLeft')
    await expect(to).toHaveAttribute('aria-valuetext', '12 Oct 2026, 15:59')
    await expect(from).toHaveAttribute('aria-valuetext', '12 Oct 2026, 10:36')
    await page.keyboard.press('Shift+End')
    await expect(caption).toHaveText('Delay of an answer. From 12 Oct 2026, 18:36 to 12 Oct 2026, 23:59')
    await from.focus()
    await page.keyboard.press('Home')
    await expect(caption).toHaveText('Delay of an answer')
  })

  test('DragToConfirm: dragged with the mouse, its value said as it goes; let go early it goes back, at the end it confirms', async ({ page }) => {
    await visit(page, '/components/actions/drag-to-confirm')
    const sizes = example(page, 'sizes')
    const thumb = sizes.getByRole('slider', { name: 'Slide to unlock' })
    const track = thumb.locator('..')
    await expect(thumb).toHaveAttribute('aria-valuenow', '0')
    // In the window, where the mouse is: the page scrolls in its own frame (main), not the window.
    await thumb.scrollIntoViewIfNeeded()
    await expect(track).toBeInViewport({ ratio: 1 })
    const knob = await thumb.boundingBox()
    const rail = await track.boundingBox()
    if (!knob || !rail) throw new Error('DragToConfirm is not drawn')
    const y = knob.y + knob.height / 2
    const start = knob.x + knob.width / 2
    const end = rail.x + rail.width - knob.width / 2
    const value = async () => Number(await thumb.getAttribute('aria-valuenow'))

    // Halfway, then let go: it goes back, nothing confirmed.
    await page.mouse.move(start, y)
    await page.mouse.down()
    await page.mouse.move((start + end) / 2, y, { steps: 12 })
    await expect.poll(value).toBeGreaterThanOrEqual(30)
    const halfway = await value()
    expect(halfway).toBeLessThanOrEqual(70)
    await expect(thumb).toHaveAttribute('aria-valuetext', `${halfway}%`)
    await page.mouse.up()
    await expect(thumb).toHaveAttribute('aria-valuenow', '0')
    await expect(sizes.getByText('Nothing confirmed yet.')).toBeVisible()

    // All the way along its track: confirmed as it is let go.
    await page.mouse.move(start, y)
    await page.mouse.down()
    await page.mouse.move((start + end) / 2, y, { steps: 12 })
    await expect.poll(value).toBeGreaterThanOrEqual(30)
    await page.mouse.move(end, y, { steps: 12 })
    await expect(thumb).toHaveAttribute('aria-valuenow', '100')
    await page.mouse.up()
    await expect(thumb).toHaveAttribute('aria-valuetext', 'Unlocked')
    await expect(sizes.getByText('Done: unlocked.')).toBeVisible()
  })
})

test.describe('layers over the page', () => {
  test('Dialog: the focus moves in, Tab and Shift+Tab go round it, Escape closes it, the focus back on what opened it', { tag: ['@smoke'] }, async ({ page, browserName }) => {
    const { next, back } = tabKeys(browserName)
    await visit(page, '/components/overlays/dialog')
    const opener = example(page, 'form').getByRole('button', { name: 'Rename' })
    await opener.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Rename the project' })
    await expect(dialog).toBeVisible()
    // The dialog itself: Enter does nothing until a control is chosen.
    await expect(dialog).toBeFocused()

    const close = dialog.getByRole('button', { name: 'Close' })
    const rename = dialog.getByRole('button', { name: 'Rename' })
    await page.keyboard.press(next)
    await expect(close).toBeFocused()
    await page.keyboard.press(next)
    await expect(dialog.getByRole('textbox', { name: 'Name' })).toBeFocused()
    await page.keyboard.press(next)
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused()
    await page.keyboard.press(next)
    await expect(rename).toBeFocused()
    // Past its last control, round to its first; and back.
    await page.keyboard.press(next)
    await expect(close).toBeFocused()
    await page.keyboard.press(back)
    await expect(rename).toBeFocused()
    await tabsStayIn(page, dialog, back)

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(opener).toBeFocused()
  })

  test('Sheet: the focus moves into the sheet, Tab and Shift+Tab go round it, Escape closes it, the focus back on its trigger', async ({ page, browserName }) => {
    const { next, back } = tabKeys(browserName)
    await visit(page, '/components/overlays/sheet')
    const trigger = example(page, 'record').getByRole('button', { name: 'Order 2026-0042' })
    await trigger.focus()
    await page.keyboard.press('Enter')
    const sheet = page.getByRole('dialog', { name: 'Order 2026-0042' })
    await expect(sheet).toBeVisible()
    await expect(sheet).toBeFocused()

    await page.keyboard.press(next)
    await expect(sheet.getByRole('button', { name: 'Acme, the customer' })).toBeFocused()
    // Before its first control, round to its last: the close button.
    await page.keyboard.press(back)
    await expect(sheet.getByRole('button', { name: 'Close' })).toBeFocused()
    await tabsStayIn(page, sheet, next)
    await tabsStayIn(page, sheet, back)

    await page.keyboard.press('Escape')
    await expect(sheet).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('Hint: hovered, its tooltip stays while the pointer moves onto it; Escape hides it', async ({ page }) => {
    await visit(page, '/components/overlays/hint')
    const refresh = example(page, 'controls').getByRole('button', { name: 'Refresh' })
    // Shown to the eye (the description is the screen reader's): a tooltip hidden from the accessibility tree.
    const tip = page.locator('[role="tooltip"]').filter({ hasText: 'Last refreshed 4 minutes ago' })

    await refresh.hover()
    await expect(tip).toBeVisible()
    const box = await restingBox(tip)
    // From the button across the gap onto the hint, which it reads: it stays past its grace (120 ms).
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 })
    expect(await staysShown(tip, 600)).toBe(true)

    await page.keyboard.press('Escape')
    await expect(tip).toBeHidden()
  })

  test('Hint: a list opened by a press shows none by itself, over what it says; opened by a key, that of the control reached', { tag: ['@smoke'] }, async ({
    page,
    browserName,
  }) => {
    const { next, back } = tabKeys(browserName)
    await visit(page, '/components/top-bar/notification-bell')
    const bell = example(page, 'items').getByRole('button', { name: /unread notifications/ })
    const readAll = page.getByRole('button', { name: 'Read all' })
    const tip = page.locator('[role="tooltip"]')

    // The focus goes to its first control either way.
    await bell.click()
    await expect(readAll).toBeFocused()
    // Longer than a hint waits before it shows (150 ms).
    await page.waitForTimeout(500)
    await expect(tip).toHaveCount(0)

    await page.keyboard.press('Escape')
    await expect(readAll).toBeHidden()
    await expect(bell).toBeFocused()
    // On with the keys, there and back. To Firefox a focus given by a script is one to be seen, its ring drawn, only once a key
    // has moved the focus since the last press: an Enter alone after a click has neither ring nor hint there.
    await page.keyboard.press(next)
    await expect(bell).not.toBeFocused()
    await page.keyboard.press(back)
    await expect(bell).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(readAll).toBeFocused()
    await expect(tip).toHaveText('Mark them all as read')
  })

  test('Hint: none by itself after a press either, where the browser calls every focus one to be seen', async ({ page }) => {
    await seesEveryFocus(page)
    await visit(page, '/components/top-bar/notification-bell')
    await example(page, 'items').getByRole('button', { name: /unread notifications/ }).click()
    await expect(page.getByRole('button', { name: 'Read all' })).toBeFocused()
    await page.waitForTimeout(500)
    await expect(page.locator('[role="tooltip"]')).toHaveCount(0)
  })

  test('DataTable: its list of columns, opened from its button; a Tab out of it closes it, the focus back on its button', async ({ page, browserName }) => {
    const { next, back } = tabKeys(browserName)
    await visit(page, '/components/tables/data-table')
    const button = example(page, 'orders').getByRole('button', { name: 'Columns shown' })
    const list = page.getByRole('dialog', { name: 'Columns shown' })
    const boxes = list.getByRole('checkbox')
    await button.focus()

    await page.keyboard.press('Enter')
    await expect(list).toBeVisible()
    await expect(boxes.first()).toBeFocused()
    const count = await boxes.count()
    for (let at = 1; at < count; at++) {
      await page.keyboard.press(next)
      await expect(boxes.nth(at)).toBeFocused()
    }
    await page.keyboard.press(next)
    await expect(list).toBeHidden()
    await expect(button).toBeFocused()

    // Shift+Tab out of its first, the same.
    await page.keyboard.press('Enter')
    await expect(boxes.first()).toBeFocused()
    await page.keyboard.press(back)
    await expect(list).toBeHidden()
    await expect(button).toBeFocused()
  })

  test('DataTable: a filter’s list, searched, ticked with Space; a Tab out of it closes it, the focus back on its button', async ({ page, browserName }) => {
    const { next } = tabKeys(browserName)
    await visit(page, '/components/tables/data-table')
    const orders = example(page, 'orders')
    const filter = orders.getByRole('group', { name: 'Filters' }).getByRole('button', { name: /^Customer/ })
    const list = page.getByRole('group', { name: 'Filter by Customer' })
    await filter.focus()

    await page.keyboard.press('Enter')
    await expect(list).toBeVisible()
    await expect(list.getByRole('searchbox', { name: 'Search the options of Customer' })).toBeFocused()
    await page.keyboard.type('w')
    await expect(list.getByRole('checkbox')).toHaveCount(2)
    await page.keyboard.press(next)
    const wayne = list.getByRole('checkbox', { name: /^Wayne/ })
    await expect(wayne).toBeFocused()
    await page.keyboard.press('Space')
    await expect(wayne).toBeChecked()
    await expect(orders.getByRole('cell', { name: 'Wayne' })).toHaveCount(1)
    await expect(orders.getByRole('cell', { name: 'Acme' })).toHaveCount(0)

    await page.keyboard.press(next)
    await expect(list.getByRole('checkbox', { name: /^Wonka/ })).toBeFocused()
    await page.keyboard.press(next)
    await expect(list.getByRole('button', { name: 'Clear' })).toBeFocused()
    await page.keyboard.press(next)
    await expect(list).toBeHidden()
    await expect(filter).toBeFocused()
    await expect(filter).toHaveAccessibleName(/1 of 9 chosen/)
  })
})

test.describe('a part read at a time', () => {
  test('ContextMeter: opened from a composer, the focus on its first part, the whole still read; the arrows go from part to part, ringed, the headline following; Enter keeps one, Escape lets it go, then closes', async ({ page }) => {
    await visit(page, '/components/ai/context-meter')
    const opener = example(page, 'in-a-composer').getByRole('button', { name: /^Context used:/ })
    await opener.focus()
    await page.keyboard.press('Enter')
    const popover = page.getByRole('dialog', { name: 'Context window' })
    await expect(popover).toBeVisible()

    // The popover gives the focus to its first control: the parts' stop. The headline keeps the whole until the arrows.
    const parts = popover.getByRole('toolbar', { name: 'What the window holds' })
    const conversation = parts.getByRole('button', { name: /^Conversation/ })
    const tools = parts.getByRole('button', { name: /^Tools/ })
    await expect(conversation).toBeFocused()
    const whole = popover.getByText('114.8k free')
    await expect(whole).toBeVisible()
    // The design's one ring, on the row the arrows reach too (its tab index moved to it).
    const ring = (row: Locator) => row.evaluate((element) => getComputedStyle(element).outlineStyle)
    await expect.poll(() => ring(conversation)).toBe('solid')
    await page.keyboard.press('ArrowDown')
    await expect(tools).toBeFocused()
    await expect.poll(() => ring(tools)).toBe('solid')
    await expect(popover.getByText('28% of what is used')).toBeVisible()
    await expect(whole).toBeHidden()

    // Nothing moves as the parts are read, the last by a long name (two lines in its row, cut in the headline): not the
    // meter's height, nor a row from under the pointer.
    const places = () =>
      parts.evaluate((element) => [element.parentElement!.offsetHeight, ...[...element.children].map((row) => (row as HTMLElement).offsetTop)])
    const files = parts.getByRole('button', { name: /^Files attached, and what was read from them/ })
    const read = await places()
    await page.keyboard.press('End')
    await expect(files).toBeFocused()
    expect(await places()).toEqual(read)
    await page.keyboard.press('Enter')
    await expect(files).toHaveAttribute('aria-pressed', 'true')
    expect(await places()).toEqual(read)
    await page.keyboard.press('Escape')
    await conversation.hover()
    await expect(popover.getByText('50% of what is used')).toBeVisible()
    expect(await places()).toEqual(read)
    await page.mouse.move(0, 0)
    await page.keyboard.press('Home')
    await page.keyboard.press('ArrowDown')
    await expect(tools).toBeFocused()

    await page.keyboard.press('Enter')
    await expect(tools).toHaveAttribute('aria-pressed', 'true')
    // The first Escape lets the part go, the popover still open; the second closes it, the focus back on its button.
    await page.keyboard.press('Escape')
    await expect(tools).toHaveAttribute('aria-pressed', 'false')
    await expect(popover).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(popover).toBeHidden()
    await expect(opener).toBeFocused()
  })

  test('CandlestickChart: one stop, ringed; the arrows, Home and End read a bar and say it, plus zooms, Escape lets go; Tab reaches the library’s link', async ({ page }) => {
    await visit(page, '/components/charts/candlestick-chart')
    const day = example(page, 'a-day')
    const plot = day.getByRole('application', { name: 'Acme shares, 18 December' })
    const readout = day.locator('dl')
    const said = page.locator('[data-ioiti-announcer="polite"]')
    const rows = day.getByRole('table', { name: 'Acme shares, 18 December: the bars in view' }).getByRole('row')
    await expect(readout).toContainText('Last bar')
    await expect(rows).toHaveCount(79)

    await plot.focus()
    await expect.poll(() => plot.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe('solid')
    // From the right, the latest bar first: on the market's clock, said to a screen reader.
    await page.keyboard.press('ArrowLeft')
    await expect(readout).toContainText('18 Dec, 15:55')
    await expect(said).toContainText('18 Dec, 15:55: open')
    await page.keyboard.press('Home')
    await expect(readout).toContainText('18 Dec, 09:30')
    await page.keyboard.press('End')
    await expect(readout).toContainText('18 Dec, 15:55')

    // Fewer bars in view: the table follows, once the view settled.
    await page.keyboard.press('+')
    await page.keyboard.press('+')
    await expect.poll(() => rows.count()).toBeLessThan(79)

    // The first Escape lets the bar go; the second is left to the page.
    await page.keyboard.press('Escape')
    await expect(readout).toContainText('Last bar')
    await expect(plot).toBeFocused()

    // The library's logo, a link its licence asks for, is the next stop, named in the interface's language.
    await page.keyboard.press('Tab')
    const logo = plot.getByRole('link', { name: 'TradingView, whose Lightweight Charts draw this chart' })
    await expect(logo).toBeFocused()
    await expect(logo).not.toHaveAttribute('title')

    // While the bars are on their way, the library's drawing is hidden under the skeleton: its link is no stop.
    const waiting = example(page, 'loading-and-empty').getByRole('application', { name: 'Acme shares, on their way' })
    await expect(waiting).toHaveAttribute('aria-busy', 'true')
    await expect(waiting.getByRole('link')).toHaveCount(0)
  })

  test('CandlestickChart: the crosshair and the readout say the same bar while the view slides and zooms: the one the keys reached, the one under a pointer at rest', async ({ page }) => {
    // What the library draws is no text of the page: the words it gives its canvases are kept as it draws them.
    await page.addInitScript(() => {
      const drawn: { text: string; on: HTMLCanvasElement }[] = []
      const fillText = CanvasRenderingContext2D.prototype.fillText
      CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
        drawn.push({ text, on: this.canvas })
        return maxWidth === undefined ? fillText.call(this, text, x, y) : fillText.call(this, text, x, y, maxWidth)
      }
      Object.assign(window, { drawn })
    })
    await visit(page, '/components/charts/candlestick-chart')
    const day = example(page, 'a-day')
    const figure = (name: string) => day.locator('dl > div').filter({ has: page.getByText(name, { exact: true }) }).locator('dd')
    // What the last frames drew: the crosshair's labels, the moment on the axis of time and the price on its scale. Of this
    // chart alone: another of the page draws too as a bar comes to it.
    const labels = () =>
      day.evaluate(async (example) => {
        const { drawn } = window as unknown as { drawn: { text: string; on: HTMLCanvasElement }[] }
        const frames = (count: number) => new Promise<void>((done) => (count === 0 ? done() : requestAnimationFrame(() => void frames(count - 1).then(done))))
        await frames(3)
        const own = drawn.filter(({ on }) => example.contains(on)).map(({ text }) => text)
        return { moment: own.filter((text) => /^\d\d \w{3}, \d\d:\d\d$/.test(text)).at(-1), last: own.slice(-60) }
      })
    const plot = day.getByRole('application')
    await plot.scrollIntoViewIfNeeded()
    await plot.focus()
    // Into the day, near enough for the view to slide at each arrow past its edge, then out again about the bar read.
    for (const key of ['ArrowLeft', 'PageDown', '+', '+', '+', '+', 'Home', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft', '-', 'End', 'ArrowRight', 'ArrowRight', '-', '-']) {
      await page.keyboard.press(key)
      const { moment, last } = await labels()
      expect(moment, `the axis after ${key}`).toBe(await day.locator('dl dd').first().textContent())
      expect(last, `the scale after ${key}`).toContain(await figure('Close').textContent())
    }

    // Under a pointer at rest, the bars zoom about the middle: what is read is the bar come under it, as the axis says.
    await page.keyboard.press('Escape')
    const box = (await plot.boundingBox())!
    await page.mouse.move(box.x + box.width / 5, box.y + box.height / 3)
    const read = new Set<string | null>()
    for (const key of ['+', '+', '+', '-', '-']) {
      await page.keyboard.press(key)
      const { moment } = await labels()
      read.add(await day.locator('dl dd').first().textContent())
      expect(moment, `the axis over a pointer at rest, after ${key}`).toBe(await day.locator('dl dd').first().textContent())
    }
    expect(read.size).toBeGreaterThan(1)
  })
})

test.describe('what scrolls in a frame of its own', () => {
  test('Table: in a frame of capped height, the keyboard scrolls its rows, under headings that stay in sight', async ({ page }) => {
    await visit(page, '/components/tables/table')
    const capped = example(page, 'capped')
    const frame = capped.getByRole('region', { name: /orders$/ })
    await frame.scrollIntoViewIfNeeded()
    const heading = capped.getByRole('columnheader', { name: 'Order' })
    const first = capped.getByRole('row').nth(1)
    const top = async (locator: Locator) => Math.round((await locator.boundingBox())?.y ?? Number.NaN)
    const at = await top(heading)
    expect(at).toBe(await top(frame))

    // A stop of the keyboard, since it holds no control and scrolls; the arrows scroll it.
    await frame.focus()
    await expect(frame).toBeFocused()
    await page.keyboard.press('End')
    await expect.poll(() => frame.evaluate((element) => element.scrollTop)).toBeGreaterThan(200)
    // The first row went up under the headings, which did not move.
    expect(await top(heading)).toBe(at)
    expect(await top(first)).toBeLessThan(at)
    // And what stands under a heading is not seen through it: its ground is opaque.
    const ground = await heading.evaluate((element) => {
      const style = getComputedStyle(element)
      return { position: style.position, colour: style.backgroundColor, image: style.backgroundImage }
    })
    expect(ground.position).toBe('sticky')
    expect(ground.colour).not.toMatch(/rgba\(.*,\s*0\)|transparent/)
    expect(ground.image).toContain('linear-gradient')
  })

  test('QueryState: an earlier answer dimmed in a box that lays nothing out, said busy', { tag: ['@smoke'] }, async ({ page, browserName }) => {
    await visit(page, '/components/states/query-state')
    const states = example(page, 'states')
    await states.getByRole('radio', { name: 'refreshing' }).click()
    const box = states.locator('[aria-busy="true"]')
    await expect(box).toHaveCount(1)
    // It arrived where the skeleton was: once its fade in ends, it stands dimmed.
    await expect.poll(() => box.evaluate((element) => getComputedStyle(element.firstElementChild as Element).opacity)).toBe('0.6')

    const seen = await box.evaluate((element) => {
      const grid = element.firstElementChild as HTMLElement
      const column = element.parentElement as HTMLElement
      return {
        display: getComputedStyle(element).display,
        opacity: getComputedStyle(grid).opacity,
        // Laid out as the column's own part: as wide as the column, the box taking no room of its own.
        gridWidth: Math.round(grid.getBoundingClientRect().width),
        columnWidth: Math.round(column.getBoundingClientRect().width),
      }
    })
    expect(seen.display).toBe('contents')
    expect(seen.opacity).toBe('0.6')
    expect(seen.gridWidth).toBe(seen.columnWidth)

    // What a screen reader is given: the box is in the accessibility tree, and busy (Chromium's tree, read by CDP).
    if (browserName === 'chromium') {
      const session = await page.context().newCDPSession(page)
      const { result } = await session.send('Runtime.evaluate', { expression: `document.querySelector('[data-example="states"] [aria-busy="true"]')` })
      const { node } = await session.send('DOM.describeNode', { objectId: result.objectId })
      const { nodes } = (await session.send('Accessibility.getFullAXTree')) as { nodes: { backendDOMNodeId?: number; ignored: boolean; properties?: { name: string }[] }[] }
      const exposed = nodes.find((each) => each.backendDOMNodeId === node.backendNodeId)
      expect(exposed?.ignored).toBe(false)
      expect(exposed?.properties?.map((property) => property.name)).toContain('busy')
    }

    await states.getByRole('radio', { name: 'loaded' }).click()
    await expect(box).toHaveCount(0)
    await expect(states.locator('[aria-busy]')).toHaveCount(0)
  })

  test('FilterBar and Columns: side by side on a wide screen, one under the other on a phone', { tag: ['@smoke'] }, async ({ page }) => {
    const box = async (locator: Locator) => {
      const found = await locator.boundingBox()
      if (!found) throw new Error('not drawn')
      return found
    }
    await page.setViewportSize({ width: 1440, height: 900 })
    await visit(page, '/components/layout/columns')
    const halves = example(page, 'halves')
    // Each panel by its heading, at the top of it.
    const queues = halves.getByRole('heading', { name: 'Queues' })
    const workers = halves.getByRole('heading', { name: 'Workers' })
    expect((await box(workers)).y).toBe((await box(queues)).y)
    expect((await box(workers)).x).toBeGreaterThan((await box(queues)).x)

    await visit(page, '/components/layout/filter-bar')
    const list = example(page, 'above-a-list')
    const tab = list.getByRole('link', { name: 'Open' }).or(list.getByRole('tab', { name: 'Open' })).or(list.getByRole('button', { name: 'Open' })).first()
    const exported = list.getByRole('button', { name: 'Export' })
    // The end at the end of the row: on the same line, to the right.
    expect((await box(exported)).x).toBeGreaterThan((await box(tab)).x + 200)

    await page.setViewportSize({ width: 390, height: 844 })
    await expect.poll(async () => (await box(exported)).y).toBeGreaterThan((await box(tab)).y + (await box(tab)).height)
    await visit(page, '/components/layout/columns')
    const phoneQueues = example(page, 'halves').getByRole('heading', { name: 'Queues' })
    const phoneWorkers = example(page, 'halves').getByRole('heading', { name: 'Workers' })
    expect((await box(phoneWorkers)).y).toBeGreaterThanOrEqual((await box(phoneQueues)).y + (await box(phoneQueues)).height)
    expect(Math.round((await box(phoneWorkers)).x)).toBe(Math.round((await box(phoneQueues)).x))
  })

  test('AnnotatedSection: its title beside what it holds where there is room, over it on a phone', { tag: ['@smoke'] }, async ({ page }) => {
    const box = async (locator: Locator) => {
      const found = await locator.boundingBox()
      if (!found) throw new Error('not drawn')
      return found
    }
    const parts = async () => {
      const settings = example(page, 'settings')
      const head = (name: string) => settings.locator('section[data-slot=section]', { has: page.getByRole('heading', { name }) }).locator('> header')
      const body = (name: string) => head(name).locator('+ div')
      return { shop: await box(head('The shop')), fields: await box(body('The shop')), news: await box(head('Notifications')), switches: await box(body('Notifications')) }
    }
    await page.setViewportSize({ width: 1440, height: 900 })
    await visit(page, '/components/layout/annotated-section')
    const wide = await parts()
    // Side by side, the columns of one part standing under those of the other.
    expect(wide.fields.x).toBeGreaterThan(wide.shop.x + wide.shop.width)
    expect(wide.fields.y).toBe(wide.shop.y)
    expect(wide.switches.x).toBe(wide.fields.x)

    await page.setViewportSize({ width: 390, height: 844 })
    await expect.poll(async () => (await parts()).fields.x).toBe((await parts()).shop.x)
    const phone = await parts()
    expect(phone.fields.y).toBeGreaterThanOrEqual(phone.shop.y + phone.shop.height)
    expect(phone.fields.width).toBe(phone.shop.width)
  })
})

test.describe('what opens large', () => {
  test('Panel: Enter on its button, Tab round in it; Escape gives up what its chart reads and shows, then puts it back, the focus on its button', async ({ page }) => {
    await visit(page, '/components/layout/panel')
    const button = example(page, 'expandable').getByRole('button', { name: 'Enlarge Orders a day' })
    await button.focus()
    await page.keyboard.press('Enter')

    const panel = page.getByRole('dialog', { name: 'Orders a day' })
    const reduce = panel.getByRole('button', { name: 'Reduce Orders a day' })
    await expect(reduce).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(panel.getByRole('img', { name: 'Orders a day' })).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(panel.getByRole('button', { name: 'Whole period' })).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(panel.getByRole('slider', { name: 'Stretch shown, from' })).toBeFocused()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await expect(reduce).toBeFocused()

    await page.keyboard.press('Tab')
    await page.keyboard.press('ArrowRight')
    // The day read, then the stretch chosen, then the panel.
    await page.keyboard.press('Escape')
    await expect(panel).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(panel).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(panel).toBeHidden()

    // From its button, at once.
    await button.focus()
    await page.keyboard.press('Enter')
    await expect(panel).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(panel).toBeHidden()
    await expect(button).toBeFocused()
  })
})

test.describe('a key of its own', () => {
  test('Button: heard in the page and listed by ?, not while text is typed, nor from under a dialog', async ({ page }) => {
    await visit(page, '/components/actions/button')
    const queue = example(page, 'own-key')
    await expect(queue.getByRole('button', { name: 'Approve' })).toHaveAttribute('aria-keyshortcuts', 'A')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('h')
    await expect(queue.getByText('Order 4022, a desk: held back')).toBeVisible()

    await page.keyboard.press('?')
    const list = page.getByRole('dialog', { name: 'Keyboard shortcuts' })
    await expect(list.getByRole('heading', { name: 'On this page' }).locator('..')).toContainText('Approve')
    // The page's buttons wait under it.
    await page.keyboard.press('a')
    await page.keyboard.press('?')
    await expect(list).toBeHidden()
    await expect(queue.getByText('Order 4022, a desk: held back')).toBeVisible()

    // In the search, a letter is a letter.
    await page.keyboard.press(`${await mod(page)}+k`)
    const search = page.getByRole('combobox')
    await expect(search).toBeFocused()
    await page.keyboard.type('a')
    await expect(search).toHaveValue('a')
    await page.keyboard.press('Escape')
    await expect(search).toBeHidden()
    await expect(queue.getByText('Order 4022, a desk: held back')).toBeVisible()
  })
})
