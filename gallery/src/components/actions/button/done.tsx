import { Button, Input } from 'ioiti-ui'
import { Send } from 'lucide-react'
import { useState } from 'react'

// What useMutation (or useAction) gives, a server's answer made up: isPending, then isSuccess until the next one.
function useAnswer(onSuccess?: () => void) {
  const [status, setStatus] = useState<'idle' | 'pending' | 'success'>('idle')
  const run = () => {
    setStatus('pending')
    window.setTimeout(() => {
      setStatus('success')
      onSuccess?.()
    }, 900)
  }
  return { run, isPending: status === 'pending', isSuccess: status === 'success' }
}

export default function ButtonDone() {
  const [saved, setSaved] = useState('Winter sale')
  const [name, setName] = useState('Winter sales')
  const save = useAnswer(() => setSaved(name))
  const send = useAnswer()
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Input aria-label="Name of the campaign" className="w-48" value={name} onChange={(event) => setName(event.target.value)} />
      <Button onClick={save.run} disabled={name === saved} pending={save.isPending} loadingText="Saving" done={save.isSuccess} doneText="Saved">
        Save
      </Button>
      <Button variant="outline" leftIcon={<Send />} onClick={send.run} pending={send.isPending} loadingText="Sending" done={send.isSuccess} doneText="Sent">
        Send a test
      </Button>
    </div>
  )
}
