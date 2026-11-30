// A server's events (`text/event-stream`, the browser's EventSource), as a page hears them: each named event's data
// parsed, whether the stream is there, and a word when it comes back after a cut, to read again what was missed.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

/** What a page does with each of a stream's events, by its name ("message" for those without one): handed its data, parsed. */
export type EventStreamHandlers<Events extends Record<string, unknown> = Record<string, unknown>> = {
  [Name in keyof Events]?: (data: Events[Name], event: MessageEvent<string>) => void
}

/** How a stream is heard. */
export interface EventStreamOptions {
  /**
   * Told when the stream is there again after a cut (the browser opens it again by itself): what was sent meanwhile is
   * lost, so read again what the page shows.
   */
  onReconnect?: () => void
  /** Sends the page's cookies to another origin's stream (EventSource's `withCredentials`). */
  withCredentials?: boolean
}

/** What a stream says of itself. */
export interface EventStream {
  /** It is open, and its events arrive; false before it opened, while it is cut, and without a stream. */
  connected: boolean
}

/**
 * Listens to a server's events at `url` (none while it is `null`): each event of a name `handlers` has is handed its
 * data, parsed as JSON (an event whose data is no JSON is not handed on). The handlers may change at each render: the
 * stream is opened again only for another `url`, or other names. It is closed when the component goes; where the
 * browser has no EventSource, nothing is opened.
 */
export function useEventStream<Events extends Record<string, unknown> = Record<string, unknown>>(
  url: string | null,
  handlers: EventStreamHandlers<Events>,
  { onReconnect, withCredentials = false }: EventStreamOptions = {},
): EventStream {
  const [connected, setConnected] = useState(false)
  const latest = useRef({ handlers, onReconnect })
  useLayoutEffect(() => {
    latest.current = { handlers, onReconnect }
  })
  const names = Object.keys(handlers).sort().join('\n')

  useEffect(() => {
    if (!url || typeof EventSource === 'undefined') return
    const source = new EventSource(url, { withCredentials })
    let cut = false
    source.addEventListener('open', () => {
      setConnected(true)
      if (!cut) return
      cut = false
      latest.current.onReconnect?.()
    })
    // The browser opens it again by itself (where the server did not close it for good).
    source.addEventListener('error', () => {
      setConnected(false)
      cut = true
    })
    for (const name of names.split('\n').filter(Boolean)) {
      source.addEventListener(name, (event) => {
        const message = event as MessageEvent<string>
        let data: unknown
        try {
          data = JSON.parse(message.data)
        } catch {
          return
        }
        const handle = (latest.current.handlers as Record<string, ((data: unknown, event: MessageEvent<string>) => void) | undefined>)[name]
        handle?.(data, message)
      })
    }
    return () => {
      source.close()
      setConnected(false)
    }
  }, [url, names, withCredentials])

  return { connected }
}
