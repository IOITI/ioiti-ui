import { Button, Input } from 'ioiti-ui'
import { Send } from 'lucide-react'
import { useState } from 'react'

import { useAnswer } from '../../../samples/live'

export default function ButtonDone() {
  const [saved, setSaved] = useState('Winter sale')
  const [name, setName] = useState('Winter sales')
  const save = useAnswer(() => setSaved(name))
  const send = useAnswer()
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Input aria-label="Name of the campaign" className="w-48" value={name} onChange={(event) => setName(event.target.value)} />
      <Button onClick={save.mutate} disabled={name === saved} pending={save.isPending} loadingText="Saving" done={save.isSuccess} doneText="Saved">
        Save
      </Button>
      <Button variant="outline" leftIcon={<Send />} onClick={send.mutate} pending={send.isPending} loadingText="Sending" done={send.isSuccess} doneText="Sent">
        Send a test
      </Button>
    </div>
  )
}
