// What goes from one moment to another without a jump: a message that comes, a chart sent elsewhere, a day played again, a
// panel that opens large. Filmed on its way, on the Motion page: only a browser can say it.
import type { Page } from '@playwright/test'

import { arrived, expect, film, openToFilm, stopClock, tabKeys, test } from './fixtures'

async function open(page: Page) {
  await page.goto('foundations/motion')
  await arrived(page)
}

/**
 * Films what the button *press* of *scene* starts, by the first words of its name, reading one measure of the element *of* in
 * it, where it is there: as it was, along its way, and once it is at rest.
 */
async function filmed(page: Page, scene: string, press: string, of: string, measure: 'top' | 'left' | 'width') {
  const values: number[] = []
  const box = page.locator(scene)
  await film(page, box.getByRole('button', { name: new RegExp(`^${press}`) }).first(), async () => {
    const value = await box.evaluate((box, [of, measure]) => box.querySelector(of)?.getBoundingClientRect()[measure], [of, measure] as const)
    if (value !== undefined) values.push(value)
  })
  return values
}

/**
 * Clicks *press* in the scene *id*, then counts the pictures its chart, a canvas, shows, looked at each 40 ms of the page's
 * clock, moved by hand: one, it was not drawn again; two or three, at once (a library may draw its last frame twice); more, on
 * its way.
 */
async function pictures(page: Page, id: string, press: string) {
  const scene = page.locator(`#${id}`)
  await scene.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await stopClock(page)
  const seen = await page.evaluateHandle(() => new Set<string>())
  const look = () =>
    scene.evaluate((element, seen) => {
      const canvas = [...element.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0]
      const small = Object.assign(document.createElement('canvas'), { width: 96, height: 48 }).getContext('2d')!
      small.drawImage(canvas, 0, 0, 96, 48)
      seen.add(small.getImageData(0, 0, 96, 48).data.join())
    }, seen)
  await look()
  await scene.getByText(press, { exact: true }).click()
  for (let time = 0; time < 600; time += 40) {
    await page.clock.runFor(40)
    await look()
  }
  await page.clock.resume()
  return seen.evaluate((seen) => seen.size)
}

/** Further at each time than at the one before, never beyond where it goes, and seen between the two three times at least. */
function expectGlide(values: number[]) {
  const [first, way, said] = [values[0], values.at(-1)! - values[0], values.map((value) => value.toFixed(1)).join(' ')]
  expect(Math.abs(way), said).toBeGreaterThan(4)
  const shares = values.map((value) => (value - first) / way)
  for (const [index, share] of shares.entries()) {
    expect(share, said).toBeGreaterThan((shares[index - 1] ?? 0) - 0.02)
    expect(share, said).toBeLessThan(1.02)
  }
  expect(shares.filter((share) => share > 0.02 && share < 0.98).length, said).toBeGreaterThan(2)
}

test.describe('a message under a condition of the page', () => {
  test('what is below makes room as it comes, and closes up as it goes', { tag: ['@smoke'] }, async ({ page }) => {
    await openToFilm(page)
    const alert = page.locator('#says').getByRole('alert')
    expectGlide(await filmed(page, '#says', 'Close the shop', 'button', 'top'))
    await expect(alert).toHaveCount(1)
    expectGlide(await filmed(page, '#says', 'Open the shop', 'button', 'top'))
    await expect(alert).toHaveCount(0)
    await expect(page.locator('#says')).not.toContainText('The shop is closed')
  })

  test('is there at once where motion is reduced', { tag: ['@smoke'] }, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openToFilm(page)
    const tops = await filmed(page, '#says', 'Close the shop', 'button', 'top')
    expect(new Set(tops.map(Math.round)).size).toBe(2)
  })
})

test.describe('candles sent to a moment', () => {
  test.beforeEach(({ page }) => page.clock.install())

  test('are drawn on their way there', { tag: ['@smoke'] }, async ({ page }) => {
    await open(page)
    expect(await pictures(page, 'candles', 'The halt')).toBeGreaterThan(6)
    // Far away: back, then in again.
    expect(await pictures(page, 'candles', 'Friday')).toBeGreaterThan(6)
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

test('candles keep the bars they show as their room changes', { tag: ['@smoke'] }, async ({ page }) => {
  await page.goto('components/charts/candlestick-chart')
  await arrived(page)
  const day = page.locator('[data-example="a-day"]')
  const plot = day.getByRole('application', { name: 'Acme shares, 18 December' })
  await plot.scrollIntoViewIfNeeded()
  /** What is read at the left edge of the plot: the first bar in view. */
  let down = 120
  const first = async () => {
    const { x, y } = (await plot.boundingBox())!
    await page.mouse.move(x + 4, y + down++)
    return day.locator('dl').textContent()
  }
  await expect.poll(first).toContain('18 Dec, 09:30')
  for (const width of [800, 1400]) {
    await page.setViewportSize({ width, height: 900 })
    // Drawn in its new room.
    await expect.poll(() => plot.evaluate((plot) => Math.abs(plot.querySelector('table')!.getBoundingClientRect().width - plot.getBoundingClientRect().width))).toBeLessThan(2)
    await expect.poll(first, `${width} px wide`).toContain('18 Dec, 09:30')
  }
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

test.describe('what is chosen', () => {
  /** The mark sent to what is chosen, there on its way alone. */
  const mark = 'button[aria-pressed="true"] > span[aria-hidden]'
  const marks = (page: Page, press: string) => filmed(page, '#sent', press, mark, 'left')

  test('has its mark sent to it, and nothing left of the way', { tag: ['@smoke'] }, async ({ page }) => {
    await openToFilm(page)
    const seen = await marks(page, '7 days')
    expectGlide(seen)
    const chosen = page.locator('#sent').getByRole('button', { name: '7 days' })
    await expect(chosen).toHaveAttribute('aria-pressed', 'true')
    expect(Math.abs(seen.at(-1)! - (await chosen.boundingBox())!.x)).toBeLessThan(1)
    await expect(page.locator('#sent').locator(mark)).toHaveCount(0)
    await expect(chosen).not.toHaveAttribute('style', /z-index/)
  })

  test('has it at once where motion is reduced', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openToFilm(page)
    expect(await marks(page, '7 days')).toEqual([])
    await expect(page.locator('#sent').getByRole('button', { name: '7 days' })).toHaveAttribute('aria-pressed', 'true')
  })
})

test('an hour that passes moves its strip along, and leaves as many blocks', { tag: ['@smoke'] }, async ({ page }) => {
  await openToFilm(page)
  // It ends where it was: from the first time, a block further along.
  expectGlide((await filmed(page, '#sent', 'An hour passes', '[role="img"]', 'left')).slice(1))
  await expect(page.locator('#sent').getByRole('img').locator('span')).toHaveCount(24)
})

test('a table wider than its room keeps its first column and fades on the side where there is more, not while the keys are on it', { tag: ['@smoke'] }, async ({ page }) => {
  await open(page)
  const frame = page.locator('#beyond [data-table-frame]')
  await frame.scrollIntoViewIfNeeded()
  const fades = () =>
    frame.evaluate((each) => {
      const { maskImage, maskPosition, maskSize } = getComputedStyle(each)
      if (maskImage === 'none') return 'whole'
      // The mask's own ends, against the frame's and what stays of it (its first column): past them, an end hides nothing.
      const more = /^calc\(100% ([+-]) ([\d.]+)px\)/.exec(maskSize)
      const [left, width] = [parseFloat(maskPosition), each.clientWidth + (more ? Number(`${more[1]}${more[2]}`) : 0)]
      const kept = parseFloat(each.style.getPropertyValue('--first-column')) || 0
      return `${left === kept ? 'fades' : 'whole'}, ${left + width === each.clientWidth ? 'fades' : 'whole'}`
    })
  /** Where the first cell of its last row is in the frame, and what is seen in its middle. */
  const first = () =>
    frame.evaluate((each) => {
      const cell = [...each.querySelectorAll('tr')].at(-1)!.cells[0]
      const [held, at] = [each.getBoundingClientRect(), cell.getBoundingClientRect()]
      const seen = document.elementFromPoint(at.left + at.width / 2, at.top + at.height / 2)
      return { from: Math.round(at.left - held.left), seen: cell.contains(seen), stays: getComputedStyle(cell).position === 'sticky' }
    })
  await expect.poll(fades).toBe('whole, fades')
  await frame.evaluate((each) => each.scrollTo({ left: 80, behavior: 'instant' }))
  await expect.poll(fades).toBe('fades, fades')
  // The others went under its first column, which names its rows.
  expect(await first()).toEqual({ from: 0, seen: true, stays: true })
  await frame.evaluate((each) => each.scrollTo({ left: each.scrollWidth, behavior: 'instant' }))
  await expect.poll(fades).toBe('fades, whole')
  // Its focus ring is drawn around it: a mask would cut it.
  await frame.focus()
  await page.keyboard.press('ArrowLeft')
  await expect.poll(fades).toBe('whole')
})

test('a chart and its rows are read together, the page where it was', { tag: ['@smoke'] }, async ({ page, browserName }) => {
  await open(page)
  const scene = page.locator('#day')
  await scene.scrollIntoViewIfNeeded()
  const lit = scene.locator('tr[data-lit]')
  const dot = scene.locator('circle[data-read]')
  const box = (await scene.locator('svg[role="img"] rect').last().boundingBox())!
  const scrolled = () => page.evaluate(() => document.querySelector('main')!.scrollTop)
  const before = await scrolled()

  // A quarter past noon: of what lasted from morning, one is over.
  await page.mouse.move(box.x + box.width * (4.25 / 11), box.y + box.height / 2)
  await expect(lit).toHaveText([/The payments wait/])
  await page.mouse.move(box.x + box.width * (3.5 / 11), box.y + box.height / 2)
  await expect(lit).toHaveText([/A sale/, /The payments wait/])
  // Lit as a row under the pointer is, past its text on both sides.
  const ground = (selector: string) => lit.first().evaluate((row, selector) => getComputedStyle(row.querySelector('td:first-child')!, selector || undefined).backgroundColor, selector)
  expect(await ground('::before')).toBe(await lit.first().evaluate((row) => getComputedStyle(row).backgroundColor))
  expect(await scrolled()).toBe(before)

  await scene.getByRole('cell', { name: 'A newsletter is sent' }).hover()
  await expect(lit).toHaveText([/A newsletter is sent/])
  await expect(dot).toHaveCount(1)
  await expect.poll(async () => { const at = (await dot.boundingBox())!; return (at.x + at.width / 2 - box.x) / box.width }).toBeCloseTo(6 / 11, 2)
  await scene.getByRole('heading').hover()
  await expect(dot).toHaveCount(0)
  await expect(lit).toHaveCount(0)

  // By the keys, through what a row holds.
  await page.goto('components/charts/chart-group')
  await arrived(page)
  const example = page.locator('#with-its-rows')
  await example.getByRole('img').focus()
  for (let step = 0; step < 6 && !(await example.getByRole('link', { name: 'INC-312' }).evaluate((link) => link === document.activeElement)); step += 1) await page.keyboard.press(tabKeys(browserName).next)
  await expect(example.locator('tr[data-lit]')).toHaveText([/INC-312/])
  await expect(example.locator('circle[data-read]')).toHaveCount(1)
})

test.describe('a day played again', () => {
  /** Where the line of the moment is across the chart of the scene, from 0 to 1, and how much of it the mask leaves whole. */
  const moment = (page: Page) =>
    page.evaluate(() => {
      const scene = document.getElementById('day')!
      const plot = [...scene.querySelectorAll<SVGRectElement>('svg[role="img"] rect')].at(-1)!
      const line = scene.querySelector('line[stroke="var(--foreground)"]')
      if (!line) return null
      const x = Number(line.getAttribute('x1'))
      const from = Number(plot.getAttribute('x'))
      return { at: (x - from) / Number(plot.getAttribute('width')), whole: Number(scene.querySelectorAll('mask rect')[1].getAttribute('width')) - x }
    })

  test('goes along its chart, lights what happens, and stands where it is paused', { tag: ['@smoke'] }, async ({ page }) => {
    await open(page)
    const scene = page.locator('#day')
    const lit = scene.locator('tr[data-lit]')
    await scene.scrollIntoViewIfNeeded()
    const scrolled = () => page.evaluate(() => document.querySelector('main')!.scrollTop)
    const before = await scrolled()
    expect(await moment(page)).toBeNull()

    // What is lit, written down each time it changes: some of it lasts half a second, less than from one look to the next.
    const seen = await scene.evaluateHandle((scene) => {
      const seen: string[] = []
      new MutationObserver(() => {
        const now = [...scene.querySelectorAll<HTMLTableRowElement>('tr[data-lit]')].map((row) => row.cells[0].textContent).join(', ')
        if (now !== seen.at(-1)) seen.push(now)
      }).observe(scene, { subtree: true, attributeFilter: ['data-lit'] })
      return seen
    })
    await scene.getByRole('radio', { name: '4×' }).click()
    await scene.getByRole('button', { name: 'Play' }).click()
    await expect.poll(async () => (await seen.jsonValue()).slice(0, 4)).toEqual(['The shop opens', '', 'A sale', 'A sale, The payments wait'])
    await scene.getByRole('button', { name: 'Pause' }).click()
    const paused = (await moment(page))!
    expect(paused.whole).toBeCloseTo(0, 1)
    // Past a quarter past eleven, as its handle says it.
    expect(paused.at).toBeGreaterThan(3.25 / 11 - 0.01)
    const minutes = 480 + paused.at * 660
    const said = (await scene.getByRole('slider', { name: 'Moment' }).getAttribute('aria-valuetext'))!
    expect(Math.abs(Number(said.slice(0, 2)) * 60 + Number(said.slice(3)) - minutes)).toBeLessThan(3)
    await expect(scene.getByText('so far that day')).toBeVisible()
    expect(await scrolled()).toBe(before)
    // To the millionth: the last digits of the place it is drawn at are the browser's.
    expect((await moment(page))!.at).toBeCloseTo(paused.at, 6)

    // To its end, by the hand: all of it is shown again.
    const handle = (await scene.getByRole('slider', { name: 'Moment' }).boundingBox())!
    await page.mouse.move(handle.x + 8 + (handle.width - 16) * paused.at, handle.y + handle.height / 2)
    await page.mouse.down()
    await page.mouse.move(handle.x + handle.width * 0.56, handle.y + handle.height / 2, { steps: 4 })
    expect((await moment(page))!.at).toBeCloseTo((handle.width * 0.56 - 8) / (handle.width - 16), 2)
    await expect(lit).toHaveText([/A newsletter is sent/])
    // Let go of off the handle.
    await page.mouse.move(handle.x + handle.width + 40, handle.y + handle.height + 60, { steps: 4 })
    await page.mouse.up()
    await expect.poll(() => moment(page)).toBeNull()
    await expect(lit).toHaveCount(0)
    await expect(scene.getByText('all day')).toBeVisible()
  })

  test('goes from one point to the next where motion is reduced', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await open(page)
    const scene = page.locator('#day')
    await scene.getByRole('button', { name: 'Play' }).click()
    const seen = new Set<number>()
    await expect.poll(async () => { const now = await moment(page); if (now) seen.add(now.at); return seen.size }, { intervals: [60] }).toBeGreaterThan(3)
    // A quarter of an hour each, over eleven hours.
    for (const at of seen) expect(Math.abs(at * 44 - Math.round(at * 44))).toBeLessThan(0.02)
  })
})

test.describe('all of a chart, under the stretch it shows', () => {
  /** What the scene shows: where the window is seen, as shares of its strip, each chart's line, and what their tables are of. */
  const shown = (page: Page) =>
    page.evaluate(() => {
      const scene = document.getElementById('along')!
      const { style } = scene.querySelector<HTMLElement>('[style*="--shown-from"]')!
      return {
        from: Number(style.getPropertyValue('--shown-from')),
        to: Number(style.getPropertyValue('--shown-to')),
        lines: [...scene.querySelectorAll('svg[role="img"]')].map((chart) => chart.querySelector('path[fill="none"]')!.getAttribute('d')),
        captions: [...scene.querySelectorAll('caption')].map((caption) => caption.textContent),
      }
    })
  /** The strip of the scene, in sight, and the pixel at a share of it. */
  const strip = async (page: Page) => {
    const scene = page.locator('#along')
    await scene.scrollIntoViewIfNeeded()
    const box = (await scene.getByRole('group', { name: 'Delay of an answer' }).boundingBox())!
    await expect.poll(async () => (await shown(page)).from).toBeGreaterThan(0)
    return { y: box.y + box.height / 2, at: (share: number) => box.x + box.width * share }
  }

  test('is moved along by its middle: both charts follow the hand, and are told where it is let go of', { tag: ['@smoke'] }, async ({ page }) => {
    await open(page)
    const { y, at } = await strip(page)
    const before = await shown(page)
    const middle = (before.from + before.to) / 2
    await page.mouse.move(at(middle), y)
    await page.mouse.down()
    await page.mouse.move(at(middle + 0.2), y, { steps: 12 })
    await expect.poll(async () => (await shown(page)).from).toBeCloseTo(before.from + 0.2, 2)
    const held = await shown(page)
    expect(held.to - held.from).toBeCloseTo(before.to - before.from, 5)
    for (const chart of [0, 1]) expect(held.lines[chart]).not.toBe(before.lines[chart])
    // The page is told of nothing yet: a screen reader's table says what it said.
    await page.mouse.up()
    await expect.poll(async () => (await shown(page)).captions).not.toEqual(before.captions)
    const { captions } = await shown(page)
    expect(captions[0]!.replace('Visits', '')).toBe(captions[1]!.replace('Delay of an answer', ''))
    // It stands there: the page has it, and the hand is no longer in it.
    await page.waitForTimeout(600)
    const after = await shown(page)
    expect(after.from).toBeCloseTo(held.from, 2)
  })

  test('goes where it is pressed beside, on its way there; at once where motion is reduced', async ({ page }) => {
    /** Presses at a share of the strip, and gives every place the window was seen at, each 40 ms of the page's clock. */
    const press = async (share: number) => {
      const { y, at } = await strip(page)
      await stopClock(page)
      await page.mouse.click(at(share), y)
      const seen = new Set<number>()
      for (let time = 0; time < 800; time += 40) {
        await page.clock.runFor(40)
        seen.add(Math.round((await shown(page)).from * 1000))
      }
      await page.clock.resume()
      return seen
    }
    await page.clock.install()
    await open(page)
    expect((await press(0.85)).size).toBeGreaterThan(5)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await open(page)
    // Where it was, where it was pressed, and the moment nearest it.
    expect((await press(0.85)).size).toBeLessThan(4)
  })

  test('is given up by Escape', async ({ page }) => {
    await open(page)
    const { y, at } = await strip(page)
    const before = await shown(page)
    await page.mouse.move(at(before.to), y)
    await page.mouse.down()
    await page.mouse.move(at(0.9), y, { steps: 5 })
    await expect.poll(async () => (await shown(page)).to).toBeCloseTo(0.9, 2)
    await page.keyboard.press('Escape')
    await expect.poll(async () => (await shown(page)).to).toBeCloseTo(before.to, 5)
    await page.mouse.up()
    expect((await shown(page)).captions).toEqual(before.captions)
  })
})

test.describe('a panel opened large', () => {
  /** The first panel of the scene, its button in sight. */
  const panel = async (page: Page, opened = open) => {
    await opened(page)
    const button = page.locator('#large').getByRole('button', { name: 'Enlarge Two weeks of a shop' })
    await button.scrollIntoViewIfNeeded()
    return { button, place: await button.locator('xpath=ancestor::section[1]').elementHandle() }
  }
  /** The panel's width as *press* is pressed: as it was, along its way, and once it is there. */
  const widths = (page: Page, press: string) => filmed(page, '#large', press, 'section', 'width')

  test('grows from its place over the whole page, its charts taking the height there is', { tag: ['@smoke'] }, async ({ page }) => {
    const { button, place } = await panel(page)
    const before = (await place!.boundingBox())!
    const held = () =>
      page.evaluate(() => {
        const scene = document.getElementById('large')!
        return {
          window: scene.querySelector<HTMLElement>('[style*="--shown-from"]')!.style.getPropertyValue('--shown-from'),
          charts: [...scene.querySelectorAll('svg[role="img"]')].slice(0, 2).map((chart) => chart.getBoundingClientRect().height),
        }
      })
    const small = await held()

    await button.click()
    const dialog = page.getByRole('dialog', { name: 'Two weeks of a shop' })
    const view = page.viewportSize()!
    await expect.poll(async () => (await dialog.boundingBox())!.width).toBeGreaterThan(view.width - 60)
    await expect.poll(async () => (await dialog.boundingBox())!.height).toBeGreaterThan(view.height - 60)
    // Over the shell: what is drawn at its corners is the panel's.
    expect(await dialog.evaluate((part) => {
      const { left, top, right } = part.getBoundingClientRect()
      return [[left + 30, top + 30], [right - 40, top + 30]].every(([x, y]) => part.contains(document.elementFromPoint(x, y)))
    })).toBe(true)
    const large = await held()
    // The same panel: its stretch is still chosen. Both charts as many times taller, and nothing left to scroll to.
    expect(large.window).toBe(small.window)
    const [first, second] = large.charts.map((height, index) => height / small.charts[index])
    expect(first).toBeGreaterThan(1.2)
    expect(second).toBeCloseTo(first, 1)
    expect(await dialog.evaluate((part) => {
      const body = part.querySelector('header')!.nextElementSibling!
      return body.scrollHeight - body.clientHeight
    })).toBeLessThanOrEqual(1)

    await page.keyboard.press('Escape')
    await expect.poll(async () => (await place!.boundingBox())!).toEqual(before)
    expect(await held()).toEqual(small)
    await expect(button).toBeFocused()
  })

  test('is seen on its way, there and back; at once where motion is reduced', async ({ page }) => {
    await panel(page, openToFilm)
    const [there, back] = [await widths(page, 'Enlarge'), await widths(page, 'Reduce')]
    expectGlide(there)
    expectGlide(back)
    const [small, large] = [there[0], there.at(-1)!]
    expect([back[0], back.at(-1)]).toEqual([large, small])
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await panel(page, openToFilm)
    expect([...new Set(await widths(page, 'Enlarge'))]).toEqual([small, large])
    expect([...new Set(await widths(page, 'Reduce'))]).toEqual([large, small])
  })

  test('leaves no hint behind, where its button was', async ({ page }) => {
    const { button } = await panel(page)
    await button.hover()
    await expect(page.getByRole('tooltip', { includeHidden: true })).toHaveText('Enlarge')
    await button.click()
    await page.waitForTimeout(500)
    await expect(page.getByRole('tooltip', { includeHidden: true })).toHaveCount(0)
  })
})

test.describe('a key shows its button', () => {
  const scene = (page: Page) => page.locator('#keys')
  const shown = (page: Page) => page.locator('[data-slot="key-shown"]')

  test('is pressed by it, seen as under a finger, for as long as the key is down', { tag: ['@smoke'] }, async ({ page }) => {
    await open(page)
    const button = scene(page).getByRole('button', { name: 'Approve' })
    await button.scrollIntoViewIfNeeded()
    const width = () => button.evaluate((each) => each.getBoundingClientRect().width)
    const before = await width()
    await page.keyboard.down('a')
    // For less than half a second, without a key let go of: looked at often.
    await expect.poll(width, { intervals: [20] }).toBeLessThan(before * 0.98)
    await expect(scene(page).getByText('Order 4021, two lamps: approved')).toBeVisible()
    await page.keyboard.up('a')
    await expect.poll(width).toBe(before)
    // An arrow kept down goes one order further, not to the last.
    for (let time = 0; time < 5; time++) await page.keyboard.down('ArrowRight')
    await page.keyboard.up('ArrowRight')
    await expect(scene(page).getByText('Order 4022, a desk: to be read')).toBeVisible()
  })

  test('is shown at its corner while Alt is held, clear of its words, and follows it as the page scrolls', { tag: ['@smoke'] }, async ({ page }) => {
    await open(page)
    const button = scene(page).getByRole('button', { name: 'Hold back' })
    await button.scrollIntoViewIfNeeded()
    await page.keyboard.down('Alt')
    const key = shown(page).filter({ hasText: /^H$/ })
    await expect(key).toBeVisible()
    const corner = async () => {
      const [box, at] = [(await key.boundingBox())!, (await button.boundingBox())!]
      const words = (await button.locator('span').first().boundingBox())!
      return { right: Math.round(box.x + box.width - at.x - at.width), top: Math.round(box.y + box.height - at.y), clear: box.y + box.height <= words.y + 1 }
    }
    await expect.poll(corner).toEqual({ right: 8, top: 7, clear: true })
    // The one that cannot be pressed (there is no order before the first) shows none.
    await expect(shown(page).filter({ hasText: '←' })).toHaveCount(0)
    await page.mouse.move(700, 400)
    await page.mouse.wheel(0, -60)
    await expect.poll(corner).toEqual({ right: 8, top: 7, clear: true })
    await page.keyboard.up('Alt')
    await expect(shown(page)).toHaveCount(0)
  })

  test('dims where motion is reduced, moving nothing', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await open(page)
    const button = scene(page).getByRole('button', { name: 'Approve' })
    await button.scrollIntoViewIfNeeded()
    const drawn = () => button.evaluate((each) => ({ width: each.getBoundingClientRect().width, dim: Number(getComputedStyle(each).opacity) < 0.9 }))
    const { width } = await drawn()
    await page.keyboard.down('a')
    await expect.poll(drawn, { intervals: [20] }).toEqual({ width, dim: true })
    await page.keyboard.up('a')
    await expect.poll(drawn).toEqual({ width, dim: false })
  })
})

test('a layer that opens leaves the rest of the page as it is styled', async ({ page, browserName, browser }) => {
  test.skip(browserName !== 'chromium', 'only Chromium says what it restyles')
  await open(page)
  await browser.startTracing(page, { categories: ['devtools.timeline'] })
  await page.evaluate(async () => {
    const layer = document.body.appendChild(document.createElement('div'))
    await new Promise((done) => setTimeout(done, 100))
    layer.remove()
    await new Promise((done) => setTimeout(done, 100))
  })
  const { traceEvents } = JSON.parse((await browser.stopTracing()).toString()) as { traceEvents: { name: string; args: { elementCount?: number } }[] }
  const restyled = traceEvents.filter((event) => event.name === 'UpdateLayoutTree').map((event) => event.args.elementCount ?? 0)
  // A selector that ends in `*` after a place among siblings (`group-last:`) made it every element there is, twice.
  expect(Math.max(...restyled)).toBeLessThan(await page.evaluate(() => document.querySelectorAll('*').length / 4))
})
