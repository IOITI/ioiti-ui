import { Button, Freshness, LiveValue, useFreshness } from 'ioiti-ui'
import { useEffect, useState } from 'react'

// What useEventStream gives, and its last event: here a price a second, and a stream cut by a button.
function usePrices() {
  const [connected, setConnected] = useState(true)
  const [last, setLast] = useState(() => ({ price: 18_120.5, at: Date.now() }))
  useEffect(() => {
    if (!connected) return
    const timer = setInterval(() => {
      setLast(({ price }) => ({ price: Math.round((price + Math.sin(price) * 4) * 100) / 100, at: Date.now() }))
    }, 1000)
    return () => clearInterval(timer)
  }, [connected])
  return { ...last, connected, toggle: () => setConnected(!connected) }
}

export default function FreshnessStream() {
  const { price, at, connected, toggle } = usePrices()
  // A stream that sends a price each second: late once two are missing, cut off as it closes.
  const source = { at, every: 1000, connected }
  const stale = useFreshness(source)?.stale
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <LiveValue value={price} stale={stale} className="text-2xl font-semibold" />
      <Freshness {...source} label="Price" />
      <Button size="sm" variant="outline" onClick={toggle}>
        {connected ? 'Cut the stream' : 'Open it again'}
      </Button>
    </div>
  )
}
