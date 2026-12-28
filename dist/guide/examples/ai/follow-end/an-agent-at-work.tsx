import { AIAgentActivity, FollowEnd, PromptComposer } from 'ioiti-ui'
import { useEffect, useState } from 'react'

const STEPS = [
  { title: 'Reads the orders of the week', found: '1,284 orders, 1,190 of them sent the day they were paid' },
  { title: 'Compares them with the week before', found: '3% more, most of it on Saturday' },
  { title: 'Looks at what was late', found: 'The van to Lyon, twice, for the same street' },
  { title: 'Reads what is left of the oak table', found: 'Four, for some two orders a day' },
  { title: 'Reads what came back', found: '11 returns, 19 the week before' },
]

export default function FollowEndAnAgentAtWork() {
  const [asked, setAsked] = useState(['How did the week go?'])
  const [done, setDone] = useState(STEPS.length)
  const atWork = done < STEPS.length
  useEffect(() => {
    if (!atWork) return
    const timer = setTimeout(() => setDone(done + 1), 1200)
    return () => clearTimeout(timer)
  }, [atWork, done])
  return (
    <div className="flex h-96 max-w-md flex-col gap-3">
      <div role="region" aria-label="The assistant’s work" tabIndex={0} className="min-h-0 flex-1 overflow-y-auto rounded-xl border border-border p-4">
        {/* Each question starts at the foot. What it is about to do gives its room up to what it found: the view stays there. */}
        <FollowEnd of={asked.length} live={atWork}>
          <p className="mb-3 text-sm font-medium">{asked.at(-1)}</p>
          <AIAgentActivity
            isRunning={atWork}
            activities={STEPS.slice(0, done + 1).map(({ title, found }, index) => ({
              id: title,
              type: 'reading',
              title,
              description: index < done ? found : 'It asks the shop for them, a page at a time, and keeps what the question is about',
              status: index < done ? 'success' : 'running',
              statusLabel: index < done ? 'Done' : undefined,
            }))}
          />
        </FollowEnd>
      </div>
      <PromptComposer
        label="Ask about the week"
        hideLabel
        placeholder="Ask about the week…"
        minRows={1}
        pending={atWork}
        onStop={() => setDone(STEPS.length)}
        onSubmit={(question) => {
          setAsked([...asked, question])
          setDone(0)
        }}
      />
    </div>
  )
}
