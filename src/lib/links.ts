import type { MouseEvent } from 'react'

/**
 * A click that follows a link in this tab. One the browser opens elsewhere (with ⌘, Ctrl, Shift or Alt:
 * another tab or window) is left to it, and leaves the page as it is. React's event, or the browser's own.
 */
export function isPlainClick(event: Pick<MouseEvent, 'button' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey'>): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
}

const ALLOWED_PROTOCOLS = ['http:', 'https:', 'mailto:']
const RELATIVE_BASE = 'https://relative.invalid'

/**
 * Returns a safe href, or null if the URL must not become a link.
 * Uses the same URL parser the browser uses, so obfuscation tricks
 * (case, tabs/newlines, leading spaces, backslashes) can't slip through.
 */
export function safeHref(raw: string | null | undefined, allowed: string[] = ALLOWED_PROTOCOLS): string | null {
  if (!raw) return null
  const value = raw.trim()
  // oxlint-disable-next-line no-control-regex
  if (!value || /[\u0000-\u001f\u007f]/.test(value)) return null

  let url: URL
  try {
    url = new URL(value, RELATIVE_BASE)
  } catch {
    return null
  }

  // Relative reference: "/docs", "./x", "#section", "?q=1"
  if (url.origin === RELATIVE_BASE) return value

  if (!allowed.includes(url.protocol)) return null
  if (url.username || url.password) return null // https://trusted.com@evil.com tricks
  return url.href // normalized, never the raw string
}
