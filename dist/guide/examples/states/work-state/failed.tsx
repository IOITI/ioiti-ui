import { Alert, Button, ProgressBar, WorkState } from 'ioiti-ui'
import { useEffect, useState } from 'react'

type State = 'ready' | 'running' | 'failed'

export default function WorkStateFailed() {
  const [state, setState] = useState<State>('ready')

  // Its server refuses it after a moment.
  useEffect(() => {
    if (state !== 'running') return
    const timer = window.setTimeout(() => setState('failed'), 1_400)
    return () => window.clearTimeout(timer)
  }, [state])

  return (
    <WorkState pending={state === 'running'} done={false} work={<ProgressBar className="max-w-md" label="Sending the 128 reminders" />}>
      {state === 'failed' && (
        <Alert tone="danger">No reminder was sent: the mail server refused the connection. It is safe to try again.</Alert>
      )}
      <Button size="sm" className="self-start" onClick={() => setState('running')}>
        {state === 'failed' ? 'Try again' : 'Send the reminders'}
      </Button>
    </WorkState>
  )
}
