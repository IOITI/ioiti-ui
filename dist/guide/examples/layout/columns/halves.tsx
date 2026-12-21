import { Columns, Panel } from 'ioiti-ui'

export default function ColumnsHalves() {
  return (
    // Two panels side by side from 1024 px, one under the other below it, at the page's gap.
    <Columns>
      <Panel title="Queues" description="What waits to be sent.">
        <p className="text-sm text-muted-foreground">3 messages waiting, the oldest 12 seconds.</p>
      </Panel>
      <Panel title="Workers" description="What sends them.">
        <p className="text-sm text-muted-foreground">4 of 4 running.</p>
      </Panel>
    </Columns>
  )
}
