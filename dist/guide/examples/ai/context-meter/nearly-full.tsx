import { Button, ContextMeter, Section } from 'ioiti-ui'
import { useState } from 'react'

// Past its second threshold, the window says so in words; the page offers what it can do about it.
export default function ContextMeterNearlyFull() {
  const [conversation, setConversation] = useState(151_800)
  const compacted = conversation < 100_000
  return (
    <Section title="Research thread" className="max-w-md">
      <ContextMeter
        total={200_000}
        model="Model 2"
        parts={[
          { label: 'Conversation', value: conversation },
          { label: 'Tools', value: 21_400 },
          { label: 'System prompt', value: 11_200 },
        ]}
        action={
          compacted ? (
            <Button size="sm" variant="ghost" onClick={() => setConversation(151_800)}>
              Undo
            </Button>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => setConversation(18_600)}>
              Compact
            </Button>
          )
        }
      >
        <p>
          {compacted
            ? 'Compacted: the conversation is summarised, its last turns kept whole.'
            : 'Compacting summarises the conversation and keeps its last turns whole.'}
        </p>
      </ContextMeter>
    </Section>
  )
}
