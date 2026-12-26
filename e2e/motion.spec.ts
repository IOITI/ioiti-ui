// What moves, and what reduced motion keeps still (AGENTS.md, "Motion is a token, and calm"): a change of page fades
// the next one in as it rises a few pixels; reduced, it only fades. What changes by itself (a row that comes, a figure,
// a dot that beats) moves once, then is still; reduced, it is marked and moves nothing. A spinner's loop stops. Jsdom has
// no view transitions, no stylesheets and lays nothing out: only a browser can say it.
import type { Page } from '@playwright/test'

import { arrived, expect, test } from './fixtures'

/** Watches every animation of the page, its keyframes, as the next frames come: the ones that move something. */
async function watchMoves(page: Page) {
  await page.evaluate(() => {
    const moves: string[] = []
    ;(window as unknown as { moves: string[] }).moves = moves
    let frames = 0
    const sample = () => {
      for (const animation of document.getAnimations()) {
        const keyframes = (animation.effect as KeyframeEffect | null)?.getKeyframes() ?? []
        // Moved: a place that changes from one keyframe to the next (a group held where it is moves nothing).
        for (const property of ['translate', 'transform'] as const) {
          const places = new Set(keyframes.map((frame) => String(frame[property] ?? 'none').trim()))
          if (places.size > 1) moves.push(`${property}: ${[...places].join(' → ')}`)
        }
      }
      if ((frames += 1) < 90) requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
}

const movesSeen = (page: Page) => page.evaluate(() => (window as unknown as { moves: string[] }).moves)

/**
 * Presses a button of the page, by its words, then reads at each frame where everything in *scope* is drawn: how many
 * things were drawn somewhere between the place they had and the one they have. What jumps has only the two. Read from
 * where things are, as framer-motion writes some of its moves by hand, which getAnimations() does not tell.
 */
const glides = (page: Page, press: string, scope: string) =>
  page.evaluate(
    async ([words, within]) => {
      const places = new Map<Element, Set<string>>()
      const read = () => {
        for (const each of document.querySelectorAll(`${within}, ${within} *`)) {
          const box = each.getBoundingClientRect()
          if (box.width === 0) continue
          places.set(each, (places.get(each) ?? new Set()).add(`${box.left.toFixed(1)},${box.top.toFixed(1)}`))
        }
      }
      const button = [...document.querySelectorAll<HTMLElement>('main button')].find((each) => each.textContent?.trim() === words)
      if (!button) throw new Error(`no button "${words}"`)
      // In sight, as for whoever presses it: what is out of the window does not move.
      button.scrollIntoView({ block: 'center', behavior: 'instant' })
      await new Promise(requestAnimationFrame)
      read()
      button.click()
      const until = performance.now() + 700
      while (performance.now() < until) {
        await new Promise(requestAnimationFrame)
        read()
      }
      return [...places.values()].filter((each) => each.size > 2).length
    },
    [press, scope] as const,
  )

/** Whether an animation of the stylesheets, by its name, is playing. */
const playing = (page: Page, name: string) =>
  page.evaluate(
    (wanted) => document.getAnimations().some((each) => each instanceof CSSAnimation && each.animationName === wanted && each.playState === 'running'),
    name,
  )

/** Whether this browser changes a page in a view transition, and says while it does: one that does not changes it at once. */
const changesPages = (page: Page) =>
  page.evaluate(() => 'startViewTransition' in document && CSS.supports('selector(:active-view-transition)'))

test.describe('a change of page', () => {
  test('comes from where it stands in the menu: below the one left, above it, or under it', { tag: ['@smoke'] }, async ({ page }) => {
    const menu = page.getByRole('navigation', { name: 'Main' })
    await page.goto('/')
    await arrived(page)
    test.skip(!(await changesPages(page)), 'no view transitions here: pages change at once')
    await watchMoves(page)
    await menu.getByRole('link', { name: 'All components' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Components' })).toBeVisible()
    await expect.poll(() => movesSeen(page)).toContain('translate: 0px 12px → 0px')
    // Nothing of it is left once the page is there.
    await expect(page.locator('html[data-page-way]')).toHaveCount(0)

    await watchMoves(page)
    await menu.getByRole('link', { name: 'Getting started' }).click()
    await expect.poll(() => movesSeen(page)).toContain('translate: 0px -12px → 0px')

    await page.goto('/patterns/list')
    await arrived(page)
    await watchMoves(page)
    await page.getByRole('table').getByRole('link').first().click()
    await expect.poll(() => movesSeen(page)).toContain('translate: 14px → 0px')
  })

  test('only fades under reduced motion: nothing moves', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await arrived(page)
    await watchMoves(page)
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'All components' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Components' })).toBeVisible()
    // Every frame of the change watched: none moved anything.
    await page.waitForFunction(() => (window as unknown as { moves: string[] }).moves !== undefined)
    await page.waitForTimeout(1000)
    expect(await movesSeen(page)).toEqual([])
  })
})

test.describe('a row that opens its page', () => {
  const listed = (page: Page) => page.getByRole('table').getByRole('link', { name: '2026-0157' })

  /** The list, read down to its 8th order. */
  async function readDown(page: Page) {
    await page.goto('/patterns/list')
    await arrived(page)
    await listed(page).evaluate((link) => link.scrollIntoView({ block: 'center', behavior: 'instant' }))
  }

  test("its name grows into the page's title", { tag: ['@smoke'] }, async ({ page }) => {
    await readDown(page)
    test.skip(!(await changesPages(page)), 'no view transitions here: pages change at once')
    const row = (await listed(page).boundingBox())!
    const from = await listed(page).evaluate(async (link: HTMLElement) => {
      link.click()
      for (let frame = 0; frame < 120; frame += 1) {
        await new Promise(requestAnimationFrame)
        const moved = document.getAnimations().find((each) => (each.effect as KeyframeEffect).pseudoElement === '::view-transition-group(ioiti-title)')
        if (!moved) continue
        const [first] = (moved.effect as KeyframeEffect).getKeyframes()
        const { m41: x, m42: y } = new DOMMatrix(String(first.transform))
        return { x, y, width: Number.parseFloat(String(first.width)) }
      }
      return null
    })
    // From the row's place and size, to the pixel a picture is cut at.
    for (const side of ['x', 'y', 'width'] as const) expect(Math.abs((from?.[side] ?? Number.NaN) - row[side]), side).toBeLessThanOrEqual(1)
    // Its title from the first moment, before the server has answered.
    await expect(page.getByRole('heading', { level: 1, name: '2026-0157' })).toBeVisible()
    await expect(page.locator('[data-opening]')).toHaveCount(0)
  })

  test('is where one left it as one comes back, and marked', { tag: ['@smoke'] }, async ({ page }) => {
    await readDown(page)
    const main = page.getByRole('main')
    const top = await main.evaluate((frame) => frame.scrollTop)
    expect(top).toBeGreaterThan(100)
    await listed(page).click()
    await expect(page.getByRole('heading', { level: 1, name: '2026-0157' })).toBeVisible()
    await page.goBack()
    await expect(page.locator('tr[data-landed]').getByRole('link')).toHaveText('2026-0157')
    await expect(listed(page)).toBeFocused()
    expect(await main.evaluate((frame) => frame.scrollTop)).toBe(top)
    // Its mark goes as any does.
    await expect(page.locator('tr[data-landed]')).toHaveCount(0)
  })

  test('fades under reduced motion: its name does not travel', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await readDown(page)
    await listed(page).click()
    await expect(page.getByRole('heading', { level: 1, name: '2026-0157' })).toBeVisible()
    await expect(page.locator('[data-opening]')).toHaveCount(0)
  })
})

test.describe("a spinner's loop", () => {
  const spinning = (page: Page) =>
    page.locator('.animate-spin').first().evaluate((element) => getComputedStyle(element).animationName)

  test('turns', async ({ page }) => {
    await page.goto('/components/states/loader')
    await arrived(page)
    expect(await spinning(page)).not.toBe('none')
  })

  test('stops under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/components/states/loader')
    await arrived(page)
    expect(await spinning(page)).toBe('none')
  })
})

test.describe('what stays, and goes to its new place', () => {
  test('a chart glides to its new data, its scale and its ticks with it, and the figure beside it moves its digits', { tag: ['@smoke'] }, async ({ page }) => {
    await page.goto('/foundations/motion')
    await arrived(page)
    const scene = page.locator('#charts')
    const figure = scene.locator('.glass-tile p').nth(1)
    const [line, was] = [await scene.locator('svg').first().boundingBox(), await figure.innerText()]
    // The line and its area, the bars, the ticks that stay, the sparkline.
    expect(await glides(page, 'A busy hour', '#charts svg')).toBeGreaterThan(20)
    await expect(figure).not.toHaveText(was)
    // What moved over the figure is gone, and the chart is as large as it was.
    await expect(figure.locator('[aria-hidden="true"]')).toHaveCount(0)
    expect(await scene.locator('svg').first().boundingBox()).toEqual(line)
    expect(await glides(page, 'An hour passes', '#charts .glass-tile p')).toBeGreaterThan(0)
  })

  test('is there at once under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/foundations/motion')
    await arrived(page)
    expect(await glides(page, 'A busy hour', '#charts svg')).toBe(0)
    expect(await glides(page, 'A busy hour', '#charts .glass-tile p')).toBe(0)
  })
})

test.describe('a state that changes', () => {
  /** Every width a badge of the scene is drawn at, from a press to its rest. */
  const widths = (page: Page) =>
    page.evaluate(async () => {
      const badge = document.querySelector<HTMLElement>('#state p .font-sans')!
      const button = [...document.querySelectorAll<HTMLElement>('#state button')].find((each) => each.textContent === 'Next step')!
      button.scrollIntoView({ block: 'center', behavior: 'instant' })
      const seen = new Set([badge.getBoundingClientRect().width.toFixed(1)])
      button.click()
      const until = performance.now() + 1200
      while (performance.now() < until) {
        await new Promise(requestAnimationFrame)
        seen.add(badge.getBoundingClientRect().width.toFixed(1))
      }
      return [...seen]
    })

  test('glides to its next one, its width and its ground, and a chip unfolds in the top bar', { tag: ['@smoke'] }, async ({ page }) => {
    await page.goto('/foundations/motion')
    await arrived(page)
    // What jumps has two widths: one between them is a glide, however few frames a slow machine draws.
    expect((await widths(page)).length).toBeGreaterThan(2)
    const bar = page.getByRole('banner')
    await page.getByRole('button', { name: 'Payments go down' }).click()
    const chip = bar.getByRole('link', { name: 'Payments down' })
    await expect(chip).toBeVisible()
    // Unfolded, nothing cuts the ring of focus around it.
    await expect.poll(() => chip.evaluate((link) => getComputedStyle(link.parentElement!.parentElement!).overflow)).toBe('visible')
  })

  test('is its next one at once under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/foundations/motion')
    await arrived(page)
    expect(await widths(page)).toHaveLength(2)
  })
})

test.describe('work that ends in front of the reader', () => {
  const scene = (page: Page) => page.locator('#work')

  test('fills its bar, then opens to its result, which is in the page from the first moment', { tag: ['@smoke'] }, async ({ page }) => {
    await page.goto('/foundations/motion')
    await arrived(page)
    await scene(page).getByRole('button', { name: 'Make it again' }).click()
    await expect(scene(page).getByRole('progressbar')).toBeVisible()
    // Where the bar stood as the result came into the page, and every height the scene has until it rests.
    const seen = await scene(page).evaluate(async (section) => {
      const heights = new Set<string>()
      let bar: string | null | undefined
      let until = performance.now() + 5_000
      while (performance.now() < until) {
        await new Promise(requestAnimationFrame)
        heights.add(section.getBoundingClientRect().height.toFixed(0))
        if (bar === undefined && section.querySelector('[role="img"]')) {
          bar = section.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow') ?? null
          until = performance.now() + 1_200
        }
      }
      return { heights: heights.size, bar }
    })
    expect(seen.bar).toBe('24')
    expect(seen.heights).toBeGreaterThan(4)
    await expect(scene(page).getByRole('progressbar', { includeHidden: true })).toHaveCount(0)
    await expect(page.locator('[data-ioiti-announcer="polite"]')).toHaveText('Report ready')
  })

  test('stopped, is not said done, and its focus is not lost', async ({ page }) => {
    await page.goto('/foundations/motion')
    await arrived(page)
    await scene(page).getByRole('button', { name: 'Make it again' }).click()
    await scene(page).getByRole('button', { name: 'Stop' }).focus()
    await page.keyboard.press('Enter')
    await expect(scene(page).getByText('Stopped before the end')).toBeVisible()
    expect(await page.evaluate(() => document.activeElement?.closest('#work') !== null)).toBe(true)
    // The next stop of the keyboard is the button of what it left.
    await page.keyboard.press('Tab')
    await expect(scene(page).getByRole('button', { name: 'Make it again' })).toBeFocused()
    await expect(page.locator('[data-ioiti-announcer="polite"]')).not.toHaveText('Report ready')
  })
})

test.describe('what changes size', () => {
  /**
   * Presses *press*, then reads at each frame how high *box* is, and where *part* of it stands: its left side, and how far
   * its foot is from the box's. What jumps has two heights: the one it had and the one it has.
   */
  const sizes = (page: Page, press: string, box: string, part: string) =>
    page.evaluate(
      async ([press, box, part]) => {
        const frame = document.querySelector<HTMLElement>(box)!
        const button = document.querySelector<HTMLElement>(press)!
        button.scrollIntoView({ block: 'nearest', behavior: 'instant' })
        await new Promise(requestAnimationFrame)
        const [heights, lefts, feet]: number[][] = [[], [], []]
        /** Kept when it is another than the last one, to a tenth of a pixel. */
        const keep = (seen: number[], length: number) => {
          if (!(Math.abs(length - (seen.at(-1) ?? Number.NaN)) < 0.1)) seen.push(length)
        }
        const read = () => {
          const edge = frame.getBoundingClientRect()
          keep(heights, edge.height)
          const held = frame.querySelector(part)?.getBoundingClientRect()
          if (!held) return
          keep(lefts, held.left - edge.left)
          keep(feet, edge.bottom - held.bottom)
        }
        read()
        button.click()
        const until = performance.now() + 700
        while (performance.now() < until) {
          await new Promise(requestAnimationFrame)
          read()
        }
        return { heights, lefts, feet, marked: document.querySelectorAll('[data-gliding]').length }
      },
      [press, box, part] as const,
    )
  /**
   * The same of a glide taken as it starts and read at set times, not at the frames a browser draws: a dialog over its scrim
   * has few of them on a slow machine. None where the box jumped.
   */
  const stepped = (page: Page, press: string, box: string, part: string) =>
    page.evaluate(
      ([press, box, part]) =>
        new Promise<{ heights: number[]; feet: number[] }>((resolve) => {
          const frame = document.querySelector<HTMLElement>(box)!
          const [heights, feet]: number[][] = [[], []]
          const watcher = new MutationObserver(() => {
            if (!frame.hasAttribute('data-gliding')) return
            watcher.disconnect()
            const glide = frame.getAnimations({ subtree: true })
            for (const time of [0, 40, 80, 120, 200, 300]) {
              for (const each of glide) each.currentTime = time
              const edge = frame.getBoundingClientRect()
              heights.push(edge.height)
              feet.push(edge.bottom - frame.querySelector(part)!.getBoundingClientRect().bottom)
            }
            resolve({ heights, feet })
          })
          watcher.observe(frame, { attributes: true, attributeFilter: ['data-gliding'] })
          document.querySelector<HTMLElement>(press)!.click()
          setTimeout(() => resolve({ heights, feet }), 3000)
        }),
      [press, box, part] as const,
    )
  const LINES = '#size [role="tab"]:nth-of-type(2)'
  const PANEL = '#size [role="tabpanel"]'
  const VIEW = 'div:not([inert]) > div > dl'
  const REFUSE = '#size button'
  const FIELD = '#size .grid > div:nth-of-type(2) > :first-child'
  const DIALOG = '[role="dialog"] > div:last-child'

  test('glides to its new height: the view of a tab, from its side; a message under its field; a dialog, its buttons with its edge', { tag: ['@smoke'] }, async ({ page }) => {
    await page.goto('/foundations/motion')
    await arrived(page)
    const view = await sizes(page, LINES, PANEL, VIEW)
    expect(view.heights.length).toBeGreaterThan(4)
    expect(Math.max(...view.heights)).toBe(view.heights.at(-1))
    // The view of a tab further on comes from the right, a few pixels, to its place.
    expect(Math.max(...view.lefts)).toBeGreaterThan(1)
    expect(Math.max(...view.lefts)).toBeLessThanOrEqual(14)
    expect(view.lefts.at(-1)).toBeCloseTo(0, 0)
    // Nothing of it is left once it is there.
    expect(view.marked).toBe(0)

    const message = await sizes(page, REFUSE, FIELD, '[role="alert"]')
    expect(message.heights.length).toBeGreaterThan(4)
    expect(message.marked).toBe(0)

    // A part that opens, by the stylesheet alone, where the browser can animate to a height it is not told.
    const part = await sizes(page, '#size summary', '#size details', 'p')
    const canUnfold = await page.evaluate(() => CSS.supports('interpolate-size', 'allow-keywords') && CSS.supports('selector(::details-content)'))
    if (canUnfold) expect(part.heights.length).toBeGreaterThan(4)
    else expect(part.heights.length).toBeGreaterThan(1)

    await page.getByRole('button', { name: 'Open the order' }).click()
    const dialog = page.getByRole('dialog', { name: 'Order 2026-0164' })
    await expect(dialog).toBeVisible()
    await arrived(page)
    const opened = await stepped(page, '[role="dialog"] button:not([aria-label])', DIALOG, 'button:not([aria-label])')
    expect(new Set(opened.heights.map((height) => height.toFixed(1))).size).toBeGreaterThan(4)
    expect(opened.heights).toEqual(opened.heights.toSorted((one, other) => one - other))
    // Its button stays where it is from the edge: a pixel of rounding, no more.
    expect(Math.max(...opened.feet) - Math.min(...opened.feet)).toBeLessThanOrEqual(1)
  })

  test('is there at once under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/foundations/motion')
    await arrived(page)
    const view = await sizes(page, LINES, PANEL, VIEW)
    expect(view.heights).toHaveLength(2)
    expect(view.lefts).toHaveLength(1)
    expect((await sizes(page, REFUSE, FIELD, '[role="alert"]')).heights).toHaveLength(2)
  })
})

test.describe('what is under the hand', () => {
  /**
   * Reads at each frame, for 1.2 s (a slow machine takes its time to point), where the ground of the list that is open stands, and where its rows do, while *act*
   * is done: its places from the top of the list, and whether a row has moved.
   */
  async function groundAs(page: Page, act: () => Promise<void>) {
    const read = page.evaluate(async () => {
      const list = [...document.querySelectorAll<HTMLElement>('[role="menu"], [role="listbox"]')].at(-1)!
      const rows = [...list.querySelectorAll<HTMLElement>('[role="option"], [role^="menuitem"]')]
      const at = (element: Element) => Math.round(element.getBoundingClientRect().top - list.getBoundingClientRect().top)
      const placed = rows.map(at)
      const grounds: number[] = []
      let still = true
      const until = performance.now() + 1200
      while (performance.now() < until) {
        await new Promise(requestAnimationFrame)
        const ground = list.querySelector('.bg-surface-hover')
        if (ground) grounds.push(at(ground))
        still &&= rows.every((row, index) => at(row) === placed[index])
      }
      return { grounds, still, placed }
    })
    await act()
    return read
  }

  const open = async (page: Page) => {
    await page.goto('foundations/motion')
    await page.getByRole('button', { name: 'Columns' }).click()
    const menu = page.getByRole('menu')
    await expect(menu.getByRole('menuitemcheckbox', { name: 'Customer' })).toBeFocused()
    // Settled where it opens.
    await page.waitForTimeout(400)
    return menu
  }

  test('one ground goes from row to row, under the pointer then the arrows, and no row moves', { tag: ['@smoke'] }, async ({ page }) => {
    const menu = await open(page)
    const pointed = await groundAs(page, () => menu.getByRole('menuitemcheckbox', { name: 'Paid on' }).hover())
    expect(pointed.still).toBe(true)
    expect(pointed.grounds[0]).toBe(pointed.placed[0])
    expect(pointed.grounds.at(-1)).toBe(pointed.placed[3])
    expect(new Set(pointed.grounds).size).toBeGreaterThan(3)

    // The keys go on from the pointer's row.
    const keyed = await groundAs(page, () => page.keyboard.press('ArrowUp'))
    expect(keyed.grounds.at(-1)).toBe(keyed.placed[2])
    expect(new Set(keyed.grounds).size).toBeGreaterThan(3)
  })

  /** Where the focus ring stands at each frame, for 400 ms, around what the next Tab gives the focus to. */
  async function ringAt(page: Page) {
    await page.locator('#hand').scrollIntoViewIfNeeded()
    await page.getByRole('button', { name: 'Columns' }).focus()
    // Heard before the key is pressed: on a page this long, a slow machine may give the focus before it listens.
    const read = await page.evaluateHandle(() => {
      const offsets = new Promise<string[]>((resolve) => {
        const watch = (event: FocusEvent) => {
          const seen: string[] = []
          const until = performance.now() + 400
          const sample = () => {
            seen.push(getComputedStyle(event.target as Element).outlineOffset)
            if (performance.now() < until) requestAnimationFrame(sample)
            else resolve(seen)
          }
          requestAnimationFrame(sample)
        }
        document.addEventListener('focusin', watch, { once: true })
      })
      // In an object: a promise given alone would be waited for.
      return { offsets }
    })
    await page.keyboard.press('Tab')
    return (await read.evaluate((held) => held.offsets)).map(Number.parseFloat)
  }

  test('the ring closes on what takes the focus from the keyboard', async ({ page }) => {
    await page.goto('foundations/motion')
    const offsets = await ringAt(page)
    expect(offsets[0]).toBeGreaterThan(4)
    expect(offsets.at(-1)).toBe(2)
  })

  test('is there at once under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const menu = await open(page)
    const { grounds, placed } = await groundAs(page, () => menu.getByRole('menuitemcheckbox', { name: 'Paid on' }).hover())
    expect(new Set(grounds)).toEqual(new Set([placed[0], placed[3]]))
    await page.keyboard.press('Escape')
    expect(new Set(await ringAt(page))).toEqual(new Set([2]))
  })
})

test.describe('each look', () => {
  type Seen = { transforms: string[]; shadows: string[]; lights: string[]; opacity: number[] }

  /**
   * Opens the menu of the looks' scene in a look, and reads at each frame it is seen at, for 600 ms from its first one, how
   * it is held (its turn and its size, from its matrix), its relief, and the animation of the ring along its edge.
   */
  async function opens(page: Page, material: string, reduced = false) {
    await page.addInitScript((kept) => window.localStorage.setItem('ioiti-gallery.theme.material', kept), material)
    if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('foundations/motion')
    const trigger = page.locator('#look').getByRole('button', { name: 'A menu' })
    await trigger.scrollIntoViewIfNeeded()
    const read = page.evaluate(
      () =>
        new Promise<Seen>((resolve) => {
          const seen: Seen = { transforms: [], shadows: [], lights: [], opacity: [] }
          let until = Number.POSITIVE_INFINITY
          const sample = () => {
            const menu = document.querySelector('[role="menu"]')
            if (menu) {
              if (until === Number.POSITIVE_INFINITY) until = performance.now() + 600
              const drawn = getComputedStyle(menu)
              if (Number(drawn.opacity) > 0) {
                seen.transforms.push(drawn.transform)
                seen.shadows.push(drawn.boxShadow)
                seen.opacity.push(Number(drawn.opacity))
              }
              for (const animation of menu.getAnimations({ subtree: true })) {
                const effect = animation.effect as KeyframeEffect
                if (effect.target === menu && effect.pseudoElement) seen.lights.push(`${effect.pseudoElement} ${(animation as CSSAnimation).animationName}`)
              }
            }
            if (performance.now() < until) requestAnimationFrame(sample)
            else resolve(seen)
          }
          requestAnimationFrame(sample)
        }),
    )
    await trigger.click()
    const { transforms, shadows, lights, opacity } = await read
    const held = transforms.map((transform) => {
      const [a = 1, b = 0] = (/^matrix\(([^)]*)\)$/.exec(transform)?.[1] ?? '1,0').split(',').map(Number)
      return { turn: (Math.atan2(b, a) * 180) / Math.PI, size: Math.hypot(a, b) }
    })
    return { held, shadows: new Set(shadows), lights: new Set(lights), opacity }
  }
  const turned = (held: { turn: number }[]) => Math.max(...held.map(({ turn }) => Math.abs(turn)))

  test('opens a menu as what it is made of: glass lit along its edge, a sticker put down, print stamped', { tag: ['@smoke'] }, async ({ page }) => {
    const glass = await opens(page, 'glass')
    expect([...glass.lights]).toEqual(['::after ioiti-gleam'])
    expect(Math.min(...glass.held.map(({ size }) => size))).toBeGreaterThanOrEqual(0.985)
    expect(turned(glass.held)).toBe(0)

    const sticker = await opens(page, 'sticker')
    expect(sticker.lights.size).toBe(0)
    expect(turned(sticker.held)).toBeGreaterThan(0.2)
    // Read back from a matrix: 3° to a thousandth.
    expect(turned(sticker.held)).toBeLessThanOrEqual(3.001)
    expect(sticker.shadows.size).toBeGreaterThan(3)
    expect(sticker.held.at(-1)).toEqual({ turn: 0, size: 1 })

    const print = await opens(page, 'print')
    expect(print.lights.size).toBe(0)
    expect(print.shadows.size).toBe(1)
    expect(turned(print.held)).toBe(0)
    expect(Math.max(...print.held.map(({ size }) => size))).toBeGreaterThan(1)
    expect(print.held.at(-1)).toEqual({ turn: 0, size: 1 })
  })

  for (const material of ['glass', 'sticker', 'print'])
    test(`only fades in under reduced motion: ${material}`, async ({ page }) => {
      const { held, shadows, lights, opacity } = await opens(page, material, true)
      expect(held.every(({ turn, size }) => turn === 0 && size === 1)).toBe(true)
      expect(shadows.size).toBe(1)
      expect(lights.size).toBe(0)
      expect(opacity[0]).toBeLessThan(1)
      expect(opacity.at(-1)).toBe(1)
    })
})

test.describe('what changes by itself', () => {
  test('a row that comes is marked for a moment as the others glide to their place; one that leaves fades, then they close up', { tag: ['@smoke'] }, async ({ page }) => {
    await page.goto('/foundations/motion')
    await arrived(page)
    const rows = page.locator('#rows').getByRole('listitem')
    await expect(rows).toHaveCount(5)
    expect(await glides(page, 'An order comes in', '#rows li')).toBeGreaterThan(4)
    await expect(rows).toHaveCount(5)
    await expect(rows.first()).toContainText('2026-0043')
    await expect(rows.first()).toHaveAttribute('data-arrived', '')
    await expect(page.locator('#rows [data-arrived]')).toHaveCount(1)
    await expect(page.locator('#rows [data-arrived]')).toHaveCount(0, { timeout: 4000 })
    // The second goes: those under it alone move.
    expect(await glides(page, 'The second is sent', '#rows li:first-child')).toBe(0)
    await expect(rows.nth(1)).toContainText('2026-0041')
  })

  test('the rows of a table too, which holds them where they are once they have come', { tag: ['@smoke'] }, async ({ page, browserName }) => {
    await page.goto('/components/tables/table')
    await arrived(page)
    const example = '[data-example="live"]'
    const rows = page.locator(`${example} tbody tr`)
    const count = await rows.count()
    const moved = await glides(page, 'An order comes in', `${example} tbody tr`)
    // A browser may not move a row of a table: it jumps there, as rows always did.
    if (browserName === 'chromium') expect(moved).toBeGreaterThan(4)
    await expect(rows.first()).toHaveAttribute('data-arrived', '')
    await expect(page.locator(`${example} [data-arrived]`)).toHaveCount(0, { timeout: 4000 })
    await expect(rows).toHaveCount(count)
    // Each under the last one, none left where it was.
    const tops = await rows.evaluateAll((all) => all.map((row) => row.getBoundingClientRect().top))
    expect(tops).toEqual([...tops].sort((a, b) => a - b))
  })

  test('a figure moves the digits that changed, and those alone', { tag: ['@smoke'] }, async ({ page }) => {
    await page.goto('/foundations/motion')
    await arrived(page)
    // Written once for a screen reader, drawn once digit by digit.
    const reads = (figure: string) => expect(page.locator('#figure').getByText(figure, { exact: true }).first()).toBeAttached()
    await reads('999.90')
    // Every digit, and one more; then the tenths alone.
    const all = await glides(page, 'Up', '#figure p')
    await reads('1,000.30')
    const tenths = await glides(page, 'Up', '#figure p')
    await reads('1,000.70')
    expect(tenths).toBeGreaterThan(0)
    expect(tenths).toBeLessThan(all)
  })

  test('a dot beats at each answer of the server, and no longer once it stops', async ({ page }) => {
    await page.clock.install()
    await page.goto('/foundations/motion')
    await arrived(page)
    const scene = page.locator('#freshness')
    await page.clock.runFor(2100)
    await expect.poll(() => playing(page, 'ioiti-beat')).toBe(true)
    await expect(scene.getByText('Live', { exact: true })).toBeVisible()
    await scene.getByRole('button', { name: 'Stop the server' }).click()
    await expect.poll(() => playing(page, 'ioiti-beat')).toBe(false)
    // Two answers missing, then six.
    await page.clock.runFor(4100)
    await expect(scene.getByText(/ago/)).toBeVisible()
    expect(await playing(page, 'ioiti-beat')).toBe(false)
    await page.clock.runFor(8100)
    await expect(scene.getByText('Cut off', { exact: true })).toBeVisible()
    expect(await playing(page, 'ioiti-beat')).toBe(false)
    await scene.getByRole('button', { name: 'Start it again' }).click()
    await page.clock.runFor(100)
    await expect(scene.getByText('Live', { exact: true })).toBeVisible()
    await expect.poll(() => playing(page, 'ioiti-beat')).toBe(true)
  })

  test('the part a link leads to is brought into view and outlined for a moment', { tag: ['@smoke'] }, async ({ page }) => {
    await page.goto('/foundations/motion')
    await arrived(page)
    await page.getByRole('link', { name: 'A part elsewhere' }).click()
    await expect(page).toHaveURL(/\/components\/states\/freshness#stream$/)
    const part = page.locator('#stream')
    await expect(part).toHaveAttribute('data-landed', '')
    await expect(part).toBeInViewport()
    expect(await playing(page, 'ioiti-mark-outline')).toBe(true)
    await expect(part).not.toHaveAttribute('data-landed', { timeout: 4000 })
    await expect(part).toHaveCSS('outline-style', 'none')
  })

  test('under reduced motion nothing glides nor beats, and a mark still says what came', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/foundations/motion')
    await arrived(page)
    expect(await glides(page, 'An order comes in', '#rows li')).toBe(0)
    await expect(page.locator('#rows [data-arrived]')).toHaveCount(1)
    expect(await playing(page, 'ioiti-mark-ground')).toBe(true)
    expect(await glides(page, 'The second is sent', '#rows li')).toBe(0)
    expect(await glides(page, 'Up', '#figure p')).toBe(0)
    expect(await glides(page, 'A dialog', '#layers [data-role]')).toBe(0)
    // The time of an answer and more.
    for (let look = 0; look < 12; look += 1) {
      expect(await playing(page, 'ioiti-beat')).toBe(false)
      await page.waitForTimeout(200)
    }
  })
})
