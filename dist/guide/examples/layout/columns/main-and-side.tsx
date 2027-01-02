import { Columns, Panel } from 'ioiti-ui'

export default function ColumnsMainAndSide() {
  return (
    // A main column and a side of 18rem from 1280 px: what the page is about, and what goes with it.
    <Columns layout="main-side" from="xl">
      <Panel title="Release 2.4" description="What it changes.">
        <p className="text-sm text-muted-foreground">Faster exports, a calendar that starts on any day, and two fixes.</p>
      </Panel>
      <Panel title="At a glance" density="compact">
        <p className="text-sm text-muted-foreground">Published on 28 November, by the platform team.</p>
      </Panel>
    </Columns>
  )
}
