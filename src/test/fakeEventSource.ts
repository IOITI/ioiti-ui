/**
 * A stand-in for the browser's EventSource in tests (jsdom has none): it opens nothing, records the streams made, and
 * lets a test open one, cut it, and send it events.
 *
 *   vi.stubGlobal('EventSource', FakeEventSource)
 */
export class FakeEventSource extends EventTarget {
  static made: FakeEventSource[] = []
  readonly url: string
  readonly withCredentials: boolean
  closed = false

  constructor(url: string | URL, init?: { withCredentials?: boolean }) {
    super()
    this.url = String(url)
    this.withCredentials = init?.withCredentials ?? false
    FakeEventSource.made.push(this)
  }

  /** The stream is there: opened, or opened again after a cut. */
  open() {
    this.dispatchEvent(new Event('open'))
  }

  /** The stream is cut (the browser would open it again). */
  cut() {
    this.dispatchEvent(new Event('error'))
  }

  /** An event of the server, by its name, its data as it is written on the wire. */
  send(name: string, data: string) {
    this.dispatchEvent(new MessageEvent(name, { data }))
  }

  close() {
    this.closed = true
  }
}
