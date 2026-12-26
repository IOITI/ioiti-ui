import { DescriptionList, Freshness } from 'ioiti-ui'
import { useState } from 'react'

export default function FreshnessStates() {
  const [opened] = useState(() => Date.now())
  return (
    <div className="max-w-md">
      <DescriptionList
        divided
        items={[
          { term: 'Its answers come', details: <Freshness state="live" at={opened} /> },
          { term: 'Two are missing', details: <Freshness state="late" at={opened - 12_000} /> },
          { term: 'Six are, or it failed', details: <Freshness state="cut" at={opened - 95_000} /> },
          { term: 'Its first is not there yet', details: <Freshness state="waiting" /> },
        ]}
      />
    </div>
  )
}
