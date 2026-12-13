import { Button, ErrorText } from 'ioiti-ui'
import { Send } from 'lucide-react'
import { useState } from 'react'

export default function EmptyTextErrorText() {
  // As a mutation holds them (TanStack Query's `useMutation`): under way, then its error.
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const send = () => {
    setSending(true)
    setError(null)
    // The request, refused after a moment.
    window.setTimeout(() => {
      setSending(false)
      setError(new Error('Could not send the invoice: the mail server does not answer.'))
    }, 800)
  }
  return (
    <div className="flex flex-col items-start gap-2">
      <Button size="sm" leftIcon={<Send />} pending={sending} loadingText="Sending" onClick={send}>
        Send the invoice
      </Button>
      {/* Under its button, read out at once: shown only while there is an error. */}
      <ErrorText error={error} />
    </div>
  )
}
