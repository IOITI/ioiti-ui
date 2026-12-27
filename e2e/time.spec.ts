// What goes from one moment to another without a jump: a message that comes, a chart sent elsewhere, a day played again, a
// panel that opens large. Read as it is drawn, frame after frame, on the Motion page: only a browser can say it.
import type { Page } from '@playwright/test'

import { arrived, expect, test } from './fixtures'

async function open(page: Page) {
  await page.goto('foundations/motion')
  await arrived(page)
}

/** Presses the button *press*, then reads one measure of the element *of* at each frame, for *ms*. */
const filmed = (page: Page, press: string, of: string, measure: 'top' | 'left' | 'height' | 'width', ms = 600) =>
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

/** Seen between where it was and where it is, twice at least (a slow machine draws few frames of a way), and never beyond. */
function expectGlide(values: number[]) {
  const [first, last] = [values[0], values.at(-1)!]
  const way = Math.abs(last - first)
  expect(way, `from ${first} to ${last}`).toBeGreaterThan(4)
  const inside = values.filter((value) => value > Math.min(first, last) + 0.5 && value < Math.max(first, last) - 0.5)
  expect(inside.length, values.map(Math.round).join(' ')).toBeGreaterThan(1)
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
    expect(await pictures(page, 'candles', 'The halt')).toBeGreaterThan(3)
    // Far away: back, then in again.
    expect(await pictures(page, 'candles', 'Friday')).toBeGreaterThan(3)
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

test.describe('what is chosen', () => {
  /** Where the mark sent to what is chosen is, at each frame after *press*: nothing once it is taken away. */
  const marks = (page: Page, press: string) =>
    page.evaluate(async (press) => {
      const scene = document.getElementById('sent')!
      const button = [...scene.querySelectorAll<HTMLElement>('button')].find((each) => each.textContent?.trim() === press)!
      button.scrollIntoView({ block: 'center', behavior: 'instant' })
      await new Promise(requestAnimationFrame)
      button.click()
      const [seen, until] = [[] as number[], performance.now() + 700]
      while (performance.now() < until) {
        await new Promise(requestAnimationFrame)
        const mark = button.querySelector(':scope > span[aria-hidden]')
        if (mark) seen.push(mark.getBoundingClientRect().left)
      }
      return { seen, own: button.getBoundingClientRect().left, left: button.getAttribute('style') ?? '', drawn: button.querySelectorAll(':scope > span[aria-hidden]').length }
    }, press)

  test('has its mark sent to it, and nothing left of the way', { tag: ['@smoke'] }, async ({ page }) => {
    await open(page)
    const { seen, own, left, drawn } = await marks(page, '7 days')
    expectGlide(seen)
    expect(Math.abs(seen.at(-1)! - own)).toBeLessThan(1)
    expect(left).not.toContain('z-index')
    expect(drawn).toBe(0)
    await expect(page.locator('#sent').getByRole('button', { name: '7 days' })).toHaveAttribute('aria-pressed', 'true')
  })

  test('has it at once where motion is reduced', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await open(page)
    expect((await marks(page, '7 days')).seen).toEqual([])
  })
})

test('an hour that passes moves its strip along, and leaves as many blocks', { tag: ['@smoke'] }, async ({ page }) => {
  await open(page)
  // It ends where it was: from the first frame, a block further along.
  expectGlide((await filmed(page, 'An hour passes', '#sent [role="img"]', 'left')).slice(1))
  await expect(page.locator('#sent').getByRole('img').locator('span')).toHaveCount(24)
})

test('a table wider than its room fades on the side where there is more, not while the keys are on it', { tag: ['@smoke'] }, async ({ page }) => {
  await open(page)
  const frame = page.locator('#beyond [data-table-frame]')
  await frame.scrollIntoViewIfNeeded()
  const fades = () =>
    frame.evaluate((each) => {
      const { maskImage, maskPosition, maskSize } = getComputedStyle(each)
      if (maskImage === 'none') return 'whole'
      // The mask's own ends, against the frame's: past it, an end hides nothing.
      const [left, width] = [parseFloat(maskPosition), each.clientWidth + (/\+ 24px/.test(maskSize) ? 24 : 0)]
      return `${left === 0 ? 'fades' : 'whole'}, ${left + width === each.clientWidth ? 'fades' : 'whole'}`
    })
  await expect.poll(fades).toBe('whole, fades')
  await frame.evaluate((each) => each.scrollTo({ left: 80, behavior: 'instant' }))
  await expect.poll(fades).toBe('fades, fades')
  await frame.evaluate((each) => each.scrollTo({ left: each.scrollWidth, behavior: 'instant' }))
  await expect.poll(fades).toBe('fades, whole')
  // Its focus ring is drawn around it: a mask would cut it.
  await frame.focus()
  await page.keyboard.press('ArrowLeft')
  await expect.poll(fades).toBe('whole')
})

test('a chart and its rows are read together, the page where it was', { tag: ['@smoke'] }, async ({ page }) => {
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
  for (let step = 0; step < 6 && !(await example.getByRole('link', { name: 'INC-312' }).evaluate((link) => link === document.activeElement)); step += 1) await page.keyboard.press('Tab')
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
    expect((await moment(page))!.at).toBe(paused.at)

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
    /** Presses at a share of the strip, and gives every place the window was seen at. */
    const press = async (share: number) => {
      const { y, at } = await strip(page)
      const film = page.evaluate(async () => {
        const window = document.querySelector<HTMLElement>('#along [style*="--shown-from"]')!
        const seen: number[] = []
        const until = performance.now() + 900
        while (performance.now() < until) {
          await new Promise(requestAnimationFrame)
          seen.push(Number(window.style.getPropertyValue('--shown-from')))
        }
        return seen
      })
      await page.waitForTimeout(150)
      await page.mouse.click(at(share), y)
      return new Set((await film).map((each) => Math.round(each * 1000)))
    }
    await open(page)
    expect((await press(0.85)).size).toBeGreaterThan(3)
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
  const panel = async (page: Page) => {
    await open(page)
    const button = page.locator('#large').getByRole('button', { name: 'Enlarge Two weeks of a shop' })
    await button.scrollIntoViewIfNeeded()
    return { button, place: await button.locator('xpath=ancestor::section[1]').elementHandle() }
  }
  /**
   * Presses *press* in the panel, and gives its width before, at four set times of its way, where it is held (a slow machine
   * draws few frames of it), and once it is there. Without a way, before and after alone.
   */
  const widths = (page: Page, press: string) =>
    page.evaluate(async (press) => {
      const button = [...document.querySelectorAll<HTMLElement>('#large button')].find((each) => each.getAttribute('aria-label') === press)!
      const part = button.closest('section')!
      const width = () => Math.round(part.getBoundingClientRect().width)
      const way = () => part.getAnimations().find((each) => (each.effect as KeyframeEffect).getKeyframes().some((frame) => 'width' in frame))
      const seen = [width()]
      button.click()
      // Drawn by the next frame, and on its way.
      await new Promise(requestAnimationFrame)
      const going = way()
      going?.pause()
      for (const share of going ? [0.1, 0.3, 0.5, 0.7] : []) {
        going!.currentTime = share * Number(going!.effect!.getComputedTiming().duration)
        seen.push(width())
      }
      going?.play()
      while (way()) await new Promise(requestAnimationFrame)
      return [...seen, width()]
    }, press)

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
    await panel(page)
    const [there, back] = [await widths(page, 'Enlarge'), await widths(page, 'Reduce')]
    // Wider at each of these times, then narrower: never a step back, nor a jump.
    expect(there).toHaveLength(6)
    expect(there).toEqual([...new Set(there)].sort((a, b) => a - b))
    expect(back).toHaveLength(6)
    expect(back).toEqual([...new Set(back)].sort((a, b) => b - a))
    expect([back[0], back[5]]).toEqual([there[5], there[0]])
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await panel(page)
    expect(await widths(page, 'Enlarge')).toEqual([there[0], there[5]])
    expect(await widths(page, 'Reduce')).toEqual([there[5], there[0]])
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
