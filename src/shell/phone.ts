import { useCallback, useSyncExternalStore } from 'react'

/** Under `md`, as Tailwind writes it (`max-md:`): where the sidebar is no longer beside the page. */
export const PHONE = '(width < 48rem)'

const query = () => (typeof window === 'undefined' || typeof window.matchMedia !== 'function' ? undefined : window.matchMedia(PHONE))

/**
 * Whether the window is a phone's, told again as it changes (a phone turned, a window made wider), where that is *asked*.
 * Never where the browser cannot say (jsdom): a test sees the shell of a wide window unless it says otherwise.
 */
export function usePhone(asked: boolean): boolean {
  const listen = useCallback(
    (tell: () => void) => {
      const media = asked ? query() : undefined
      media?.addEventListener?.('change', tell)
      return () => media?.removeEventListener?.('change', tell)
    },
    [asked],
  )
  return useSyncExternalStore(
    listen,
    () => asked && (query()?.matches ?? false),
    () => false,
  )
}
