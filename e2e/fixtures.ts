// What every test of a page is held to, by itself (an automatic fixture): nothing said wrong in the console, no error
// uncaught, no request failed, nothing asked of another origin (the package loads nothing from elsewhere: a strict
// Content-Security-Policy holds). The pages whose examples fail on purpose say so in the console as React does, and
// only that is let through there.
import { expect, test as base } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'

/**
 * Pages that show a failure on purpose, and what they may say of it: React writes each error a boundary catches in the
 * console, a route's loader throws, an example breaks its chart.
 */
const DELIBERATE: [RegExp, RegExp][] = [
  [/\/components\/states(\/error-state)?$|\/patterns\/states$/, /error boundary|The above error occurred|reading 'map'|could not be drawn|Failed to fetch dynamically imported module/i],
  [/\/components\/shell(\/router-error-page)?$/, /error boundary|The above error occurred|The server answered 500|status of 40[34]/i],
]

const ABORTED = /ERR_ABORTED|NS_BINDING_ABORTED|cancelled/i

export const test = base.extend<{ guard: void }>({
  guard: [
    async ({ page, baseURL }, use) => {
      const origin = new URL(baseURL ?? 'http://localhost').origin
      const problems: string[] = []
      page.on('pageerror', (error) => problems.push(`uncaught: ${error.message}`))
      page.on('console', (message) => {
        if (message.type() === 'error') problems.push(`console: ${message.text()}`)
      })
      page.on('requestfailed', (request) => {
        const why = request.failure()?.errorText ?? ''
        // A request a navigation cut short (the next page asked for before the last one's fonts arrived) is no failure.
        if (!ABORTED.test(why)) problems.push(`failed: ${request.url()} (${why})`)
      })
      await page.route('**/*', (route) => {
        const url = new URL(route.request().url())
        if (url.origin === origin || url.protocol === 'data:' || url.protocol === 'blob:') return route.continue()
        problems.push(`another origin: ${url.href}`)
        return route.abort()
      })
      await use()
      const path = new URL(page.url()).pathname
      const allowed = DELIBERATE.filter(([where]) => where.test(path)).map(([, what]) => what)
      const left = problems.filter((problem) => !allowed.some((what) => what.test(problem)))
      expect(left, `what ${path} said went wrong`).toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

/** Waits for what moves as a page arrives to come to rest (a loop, a spinner's, never does: it is not waited for). */
export async function settled(page: Page): Promise<void> {
  await page.waitForFunction(() =>
    document.getAnimations().every((animation) => {
      const iterations = animation.effect?.getTiming().iterations
      return animation.playState !== 'running' || iterations === Infinity
    }),
  )
}

/**
 * The page's heading, once its category's examples have arrived (a chunk of their own), and the record it is about where it is
 * named by one: until then it says "Loading", and what comes with the answer has not come yet.
 */
export async function arrived(page: Page): Promise<void> {
  const heading = page.getByRole('heading', { level: 1 }).first()
  await expect(heading).toBeVisible()
  await expect(heading.locator('.sr-only')).toHaveCount(0)
  await settled(page)
}

/**
 * Stops the page's clock, installed before it opened (`page.clock.install()`), for a test to move it by hand
 * (`page.clock.runFor`): what lasts a moment lasts as long on a slow machine. It is ahead of the browser's own from then on:
 * a fade the browser plays starts late by as much.
 */
export async function stopClock(page: Page): Promise<void> {
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1_000))
}

/** Opens a page, the Motion one by default, its clock ready to be moved by hand: what is played there is filmed (`film`). */
export async function openToFilm(page: Page, path = '/foundations/motion'): Promise<void> {
  await page.clock.install()
  await page.goto(path)
  await arrived(page)
}

/** Between two pictures of a film, in milliseconds: two frames of a screen. */
const PICTURE = 35

/**
 * Plays what *press* starts as a film: *look* reads the page before it, then at each picture, as many of them on a slow machine,
 * which draws three frames of a glide, or none. The page's clock (`openToFilm`) is moved by hand, and with it what scripts draw;
 * what the browser plays by itself, a transition or an animation, is held as it starts, and taken on by as much. *press* is a
 * button, pressed in the page for nothing to start before it is held, or an act, whose transitions may have begun by then.
 */
export async function film(page: Page, press: Locator | (() => Promise<void>), look: () => Promise<unknown>, length = 700): Promise<void> {
  await stopClock(page)
  /** Takes each animation of the page on by *by* milliseconds, and holds it there; told none, lets them go on by themselves. */
  const goOn = await page.evaluateHandle(() => {
    const held = new Set<Animation>()
    const hold = (each: Animation, at: number) => {
      held.add(each)
      each.pause()
      each.currentTime = at
    }
    // A loop, a spinner's, is left to itself.
    const ends = (each: Animation) => Number.isFinite(Number(each.effect?.getComputedTiming().endTime))
    // What a script starts is held from the first, whatever it says of when it started: by the page's clock, which is not the
    // browser's, it may be over already.
    const { animate } = Element.prototype
    const startTime = Object.getOwnPropertyDescriptor(Animation.prototype, 'startTime')!
    Element.prototype.animate = function (...how) {
      const way = animate.apply(this, how)
      if (ends(way)) hold(way, 0)
      return way
    }
    Object.defineProperty(Animation.prototype, 'startTime', { ...startTime, set: () => {} })
    return async (by?: number) => {
      // React draws what a timer changed in a task of its own, asked for as this one is: after it.
      await new Promise((drawn) => {
        const { port1, port2 } = new MessageChannel()
        port1.onmessage = drawn
        port2.postMessage(null)
      })
      for (const each of document.getAnimations()) {
        // What is over is left as it is, and what another holds.
        if (!ends(each) || each.playState !== (held.has(each) ? 'paused' : 'running')) continue
        const at = (held.has(each) ? Number(each.currentTime) : 0) + (by ?? 0)
        if (by === undefined) each.play()
        else if (at < Number(each.effect!.getComputedTiming().endTime)) hold(each, at)
        else each.finish()
      }
      if (by !== undefined) return
      Element.prototype.animate = animate
      Object.defineProperty(Animation.prototype, 'startTime', startTime)
    }
  })
  if (typeof press === 'function') {
    await look()
    await press()
  } else {
    // In sight, as for whoever presses it: what is out of the window does not move. Seen there by what watches for it, too.
    await press.evaluate(
      (button) =>
        new Promise<void>((seen) => {
          button.scrollIntoView({ block: 'center', behavior: 'instant' })
          new IntersectionObserver((_, watcher) => {
            watcher.disconnect()
            seen()
          }).observe(button)
        }),
    )
    await look()
    await press.evaluate((button, goOn) => {
      ;(button as HTMLElement).click()
      return goOn(0)
    }, goOn)
  }
  for (let time = 0; time < length; time += PICTURE) {
    await page.clock.runFor(PICTURE)
    await goOn.evaluate((goOn, by) => goOn(by), PICTURE)
    await look()
  }
  await goOn.evaluate((goOn) => goOn())
  await page.clock.resume()
}

/**
 * A browser that calls every focus one to be seen (`:focus-visible`), as Safari before 27 does the one a script gives once a
 * button was pressed on its icon. Before the page opens.
 */
export async function seesEveryFocus(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const { matches, querySelector } = Element.prototype
    Object.assign(Element.prototype, {
      matches(this: Element, selector: string) {
        return selector === ':focus-visible' ? this === document.activeElement : matches.call(this, selector)
      },
      querySelector(this: Element, selector: string) {
        if (selector !== ':focus-visible') return querySelector.call(this, selector)
        const focused = document.activeElement
        return focused !== this && this.contains(focused) ? focused : null
      },
    })
  })
}

/** The gallery's components in French from the first paint, as its language choice keeps it (language-context.ts). */
export async function inFrench(page: Page): Promise<void> {
  await page.addInitScript(() => window.localStorage.setItem('ioiti-gallery.language', 'fr'))
}

/**
 * Tab and Shift+Tab as a keyboard's user presses them, to reach every control and link: in WebKit on a Mac, Tab goes
 * from text field to text field only (Safari's default), and Option+Tab reaches the rest.
 */
export function tabKeys(browserName: string): { next: string; back: string } {
  const option = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+' : ''
  return { next: `${option}Tab`, back: `${option}Shift+Tab` }
}
