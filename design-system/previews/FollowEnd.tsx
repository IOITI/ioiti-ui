import { Button, useFollowEnd } from 'ioiti-ui'
import { useState } from 'react'
import { createRoot } from 'react-dom/client'

function FollowEndYourOwnButton() {
  const [lines, setLines] = useState(() => Array.from({ length: 14 }, (_, index) => `Parcel ${index + 1} weighed`))
  const { ref, away, toEnd } = useFollowEnd<HTMLUListElement>({ of: 'parcels', live: true })
  return (
    <div className="max-w-sm space-y-3">
      <div role="region" aria-label="Parcels weighed" tabIndex={0} className="h-40 overflow-y-auto rounded-xl border border-border p-3 text-sm tabular-nums">
        <ul ref={ref} className="space-y-1.5">
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={() => setLines([...lines, `Parcel ${lines.length + 1} weighed`])}>
          Weigh one more
        </Button>
        <Button size="sm" variant="outline" disabled={!away} onClick={toEnd}>
          Back to the last one
        </Button>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <div className="w-full p-5">
    <FollowEndYourOwnButton />
  </div>,
)
