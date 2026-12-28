// Back, and Forward: a page one returns to is as one left it, where it was scrolled, the row one opened marked.
import { markLanded } from '../lib/land.js'

/** What the shell keeps of a visit to a page, for as long as it is open. */
export interface Visit {
  /** How far down the page was scrolled. */
  top: number
  /** The link it was left by, its whole address. */
  link?: string
}

/** How long a page is waited for: its rows may still be on their way. */
const WAIT = 3000

/** What a link opened, in the page it stands in: the row of a table or of a list, the card a phone shows for one. */
const ROW = 'tr, li, [data-table-card]'

/** What the reader does meanwhile: the page is theirs from then on. */
const TAKES_OVER = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const

/** Whether nothing has the focus: the link one comes back to may take it. */
const isFocusFree = () => document.activeElement === null || document.activeElement === document.body

/**
 * Brings *main*, which *scroller* scrolls, back to what it was at the end of a visit: at once where its content is there
 * already, as it comes otherwise, 3 s at most and until the reader scrolls, presses or types. The row of the link it was
 * left by is marked for a moment, and the link takes the focus where nothing has it. Gives what stops it.
 */
export function returnTo(main: HTMLElement, scroller: HTMLElement, { top, link }: Visit): () => void {
  let done = () => {}
  const land = (): boolean => {
    const opened = link === undefined ? undefined : [...main.querySelectorAll('a')].find((each) => each.href === link)
    const reaches = scroller.scrollHeight - scroller.clientHeight >= top - 1
    if (!opened && (link !== undefined || !reaches)) {
      // Nothing yet, or a page that no longer has that row: where it was, if it is long enough.
      if (reaches) scroller.scrollTop = top
      return false
    }
    scroller.scrollTop = top
    if (!opened) return true
    // Shorter than it was, or its rows in another order: the row in sight all the same.
    opened.scrollIntoView?.({ block: 'nearest' })
    done = markLanded(opened.closest(ROW) ?? opened)
    if (isFocusFree()) opened.focus({ preventScroll: true })
    return true
  }
  if (land()) return () => done()

  const observer = new MutationObserver(() => land() && stop())
  const sizes = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(() => land() && stop())
  const stop = () => {
    observer.disconnect()
    sizes?.disconnect()
    window.clearTimeout(late)
    for (const each of TAKES_OVER) document.removeEventListener(each, stop, true)
  }
  const late = window.setTimeout(stop, WAIT)
  observer.observe(main, { childList: true, subtree: true })
  if (main.firstElementChild) sizes?.observe(main.firstElementChild)
  for (const each of TAKES_OVER) document.addEventListener(each, stop, { capture: true, passive: true })
  return () => {
    stop()
    done()
  }
}
