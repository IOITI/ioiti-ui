import { act, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { FakeEventSource } from '../test/fakeEventSource.js'
import { useEventStream } from './event-stream.js'

interface Quote {
  price: number
}

beforeEach(() => {
  FakeEventSource.made = []
  vi.stubGlobal('EventSource', FakeEventSource)
})
afterEach(() => vi.unstubAllGlobals())

function Ticker({ url = '/api/live', onReconnect }: { url?: string | null; onReconnect?: () => void }) {
  const [price, setPrice] = useState<number | null>(null)
  const [count, setCount] = useState(0)
  const { connected } = useEventStream<{ quote: Quote }>(url, { quote: (quote) => {
    setPrice(quote.price)
    setCount((was) => was + 1)
  } }, { onReconnect })
  return (
    <>
      <p>{connected ? 'Live' : 'Not live'}</p>
      <p>Price {price ?? 'none'}, {count} quotes</p>
    </>
  )
}

const stream = () => FakeEventSource.made[FakeEventSource.made.length - 1]!

describe("a server's events (useEventStream)", () => {
  it('opens the stream, hands each event its data parsed, and says it is there', () => {
    render(<Ticker />)
    expect(stream().url).toBe('/api/live')
    expect(screen.getByText('Not live')).toBeInTheDocument()

    act(() => stream().open())
    expect(screen.getByText('Live')).toBeInTheDocument()
    act(() => stream().send('quote', '{"price":8.42}'))
    expect(screen.getByText('Price 8.42, 1 quotes')).toBeInTheDocument()
  })

  it('passes over an event whose data is no JSON, and events it has no handler for', () => {
    render(<Ticker />)
    act(() => {
      stream().open()
      stream().send('quote', 'not json')
      stream().send('bar', '{"price":1}')
    })
    expect(screen.getByText('Price none, 0 quotes')).toBeInTheDocument()
  })

  it('says when it is cut, and tells the page when it is there again, not when it first opens', () => {
    const reconnected = vi.fn()
    render(<Ticker onReconnect={reconnected} />)
    act(() => stream().open())
    expect(reconnected).not.toHaveBeenCalled()

    act(() => stream().cut())
    expect(screen.getByText('Not live')).toBeInTheDocument()
    act(() => stream().open())
    expect(screen.getByText('Live')).toBeInTheDocument()
    expect(reconnected).toHaveBeenCalledOnce()
  })

  it('opens it once whatever the renders, again for another address, and none for none; closes it when it goes', () => {
    const { rerender, unmount } = render(<Ticker url="/api/live?asset=1" />)
    act(() => stream().send('quote', '{"price":1}'))
    rerender(<Ticker url="/api/live?asset=1" />)
    expect(FakeEventSource.made).toHaveLength(1)

    rerender(<Ticker url="/api/live?asset=2" />)
    expect(FakeEventSource.made).toHaveLength(2)
    expect(FakeEventSource.made[0]?.closed).toBe(true)

    rerender(<Ticker url={null} />)
    expect(FakeEventSource.made[1]?.closed).toBe(true)
    expect(FakeEventSource.made).toHaveLength(2)
    unmount()
  })

  it('opens nothing where the browser has no EventSource', () => {
    vi.stubGlobal('EventSource', undefined)
    render(<Ticker />)
    expect(screen.getByText('Not live')).toBeInTheDocument()
  })
})
