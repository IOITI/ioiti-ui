import { useCallback, useEffect, useRef } from 'react'
import type { RefObject } from 'react'

import { isPlainClick } from '../lib/links.js'

/** A link followed in this tab, as it was when it was pressed: the page it stood in is gone when the next one asks. */
export interface FollowedLink {
  /** Its address, without its query and its part. */
  pathname: string
  /** What it says the page is to this one (`next`, `prev`). */
  rel: string
}

const decoded = (path: string) => {
  try {
    return decodeURI(path)
  } catch {
    return path
  }
}

/** Whether a link led to *pathname*, an address of the router's: under the path the application is served at (`/admin`). */
export const ledTo = (link: FollowedLink | null, pathname: string): link is FollowedLink =>
  link !== null && decoded(link.pathname).endsWith(decoded(pathname))

/** Takes the last link followed in *frame*, heard of before React and the router: the page it led to asks once. */
export function useFollowedLink(frame: RefObject<HTMLElement | null>): () => FollowedLink | null {
  const followed = useRef<FollowedLink | null>(null)
  useEffect(() => {
    const element = frame.current
    if (!element) return
    const follow = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null
      if (!link?.href || !isPlainClick(event)) return
      followed.current = { pathname: link.pathname, rel: link.rel }
    }
    element.addEventListener('click', follow)
    return () => element.removeEventListener('click', follow)
  }, [frame])
  return useCallback(() => {
    const link = followed.current
    followed.current = null
    return link
  }, [])
}
