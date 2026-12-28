import { Button, ContextMeter, Section } from 'ioiti-ui'
import { useState } from 'react'

// A conversation's window, its parts largest first: each turn adds to the conversation, and the figures move to it.
const START = 49_200
const TURN = 18_400

export default function ContextMeterConversation() {
  const [conversation, setConversation] = useState(START)
  const full = conversation + 45_400 >= 200_000
  return (
    <Section
      title="This conversation"
      className="max-w-md"
      action={
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => setConversation(START)} disabled={conversation === START}>
            Start again
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setConversation(Math.min(conversation + TURN, 154_600))} disabled={full}>
            Add a turn
          </Button>
        </div>
      }
    >
      <ContextMeter
        total={200_000}
        model="Model 2"
        parts={[
          { label: 'Conversation', value: conversation },
          { label: 'Tools', value: 24_000 },
          { label: 'System prompt', value: 12_000 },
          { label: 'Memory', value: 6_300 },
          { label: 'Files', value: 3_100 },
        ]}
      />
    </Section>
  )
}
