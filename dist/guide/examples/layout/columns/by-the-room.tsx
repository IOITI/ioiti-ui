import { Columns, Panel, ResizableHandle, ResizablePanel, ResizablePanels } from 'ioiti-ui'

export default function ColumnsByTheRoom() {
  return (
    // Drag the handle: the columns follow the panel they are in, not the window.
    <ResizablePanels stackBelow={640} className="h-80 rounded-xl border border-border">
      <ResizablePanel defaultSize={82} minSize={35} label="the page">
        <Columns by="room" from="md" className="p-4">
          <Panel title="Queues">
            <p className="text-sm text-muted-foreground">3 messages waiting, the oldest 12 seconds.</p>
          </Panel>
          <Panel title="Workers">
            <p className="text-sm text-muted-foreground">4 of 4 running.</p>
          </Panel>
        </Columns>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize={18} minSize={15} label="the assistant">
        <p className="p-4 text-sm text-muted-foreground">An assistant beside the page.</p>
      </ResizablePanel>
    </ResizablePanels>
  )
}
