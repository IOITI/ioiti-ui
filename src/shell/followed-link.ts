// The links followed in the shell, as they were when they were pressed: the page a link stood in is gone when the one it led
// to asks which side it comes from, what it is called, and what grows into its title.
import { isPlainClick } from '../lib/links.js'
import { isMotionReduced } from '../lib/motion.js'

/** On a link that opens a page, then on that page's title: the browser moves one into the other (motion.css). */
export const OPENING_ATTRIBUTE = 'data-opening'
/** On a link whose words are the name of its page: they stand in its title while its record loads. */
export const PAGE_NAME_ATTRIBUTE = 'data-page-name'

/** The most names kept: those of the last links followed. */
const NAMES = 50

/** A link followed in this tab. */
export interface FollowedLink {
  /** Its whole address, by which it is found again in its page as one comes back to it. */
  href: string
  /** Its path alone. */
  pathname: string
  /** What it says its page is to this one (`next`, `prev`). */
  rel: string
  words: string
  /** Whether it stood in the page itself: not in the sidebar, nor in the top bar. */
  inPage: boolean
  /** Whether its words may travel to the title: it is then marked. */
  opening: boolean
}

export interface FollowedLinks {
  /** Hears a click, before React and the router do. */
  follow: (event: MouseEvent) => void
  /** The last link followed, given once: to the page it led to. */
  take: () => FollowedLink | null
  /** The name of a page, as the last link to it said it, where its words were its name. */
  nameOf: (pathname: string) => string | undefined
}

export const wordsOf = (element: Element) => (element.textContent ?? '').trim().replace(/\s+/g, ' ')

const decoded = (path: string) => {
  try {
    return decodeURI(path)
  } catch {
    return path
  }
}

/** Whether a path of the browser's is *pathname*, a path of the router's: under the one the application is served at (`/admin`). */
export const leadsTo = (path: string, pathname: string) => decoded(path).endsWith(decoded(pathname))

/** Marks what moves into the title, or the title itself. One at a time: two of one name, and the browser moves neither. */
export function markOpening(element?: Element): void {
  for (const each of document.querySelectorAll(`[${OPENING_ATTRIBUTE}]`)) each.removeAttribute(OPENING_ATTRIBUTE)
  element?.setAttribute(OPENING_ATTRIBUTE, '')
}

/**
 * Whether a link of the page may be drawn on its way to a title. It is its words alone, on one line: one with room around
 * them (a button, a cell) would start larger than they are. And it is wholly in sight: its picture knows nothing of what
 * cuts it.
 */
function mayTravel(link: Element): boolean {
  const [box, ...more] = link.getClientRects()
  const page = link.closest('main')
  if (!box || more.length > 0 || !page) return false
  const words = document.createRange()
  words.selectNodeContents(link)
  if (box.width - words.getBoundingClientRect().width > 1) return false
  for (let frame = link.parentElement; frame; frame = frame.parentElement) {
    if (frame === page || getComputedStyle(frame).overflow !== 'visible') {
      const { left, top, right, bottom } = frame.getBoundingClientRect()
      if (box.left < left || box.top < top || box.right > right || box.bottom > bottom) return false
    }
    if (frame === page) return true
  }
  return false
}

export function followedLinks(): FollowedLinks {
  let last: FollowedLink | null = null
  const names = new Map<string, string>()
  return {
    follow(event) {
      const link = event.target instanceof Element ? event.target.closest('a') : null
      if (!link?.href || !isPlainClick(event)) return
      const { href, pathname, rel } = link
      const words = wordsOf(link)
      const opening = words !== '' && !isMotionReduced() && mayTravel(link)
      markOpening(opening ? link : undefined)
      last = { href, pathname, rel, words, inPage: link.closest('main') !== null, opening }
      if (!link.hasAttribute(PAGE_NAME_ATTRIBUTE) || !words) return
      // The last one last: the first of the map is the oldest.
      names.delete(pathname)
      names.set(pathname, words)
      if (names.size > NAMES) names.delete(names.keys().next().value!)
    },
    take() {
      const link = last
      last = null
      return link
    },
    nameOf: (pathname) => [...names].findLast(([path]) => leadsTo(path, pathname))?.[1],
  }
}
