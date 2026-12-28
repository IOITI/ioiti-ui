import { Button, FollowEnd } from 'ioiti-ui'
import { useEffect, useState } from 'react'

const WORDS =
  'The orders of the week come to 1,284, a little more than the week before. Most of them came on Saturday, as they do before a holiday, and nine in ten left the shop the day they were paid. Three things are worth a look. The van to Lyon was late twice, both times for the same street. The oak table is almost out of stock: at this pace, there is none left by Thursday. And the returns went down again, now that the photographs show the true colour of the chairs. Shall I write to the workshop about the tables?'.split(' ')

export default function FollowEndAnAnswer() {
  const [asked, setAsked] = useState(1)
  const [said, setSaid] = useState(40)
  const live = said < WORDS.length
  useEffect(() => {
    if (!live) return
    const timer = setTimeout(() => setSaid(said + 1), 70)
    return () => clearTimeout(timer)
  }, [live, said])
  return (
    <div className="max-w-md space-y-3">
      <div role="region" aria-label="The conversation" tabIndex={0} className="h-48 overflow-y-auto rounded-xl border border-border p-4 text-sm leading-relaxed">
        <FollowEnd of={asked} live={live}>
          <p className="mb-3 font-medium">How did the week go?</p>
          <p className="text-muted-foreground">{WORDS.slice(0, said).join(' ')}</p>
        </FollowEnd>
      </div>
      <Button
        size="sm"
        variant="outline"
        onClick={() => {
          setAsked(asked + 1)
          setSaid(1)
        }}
      >
        Ask it again
      </Button>
    </div>
  )
}
