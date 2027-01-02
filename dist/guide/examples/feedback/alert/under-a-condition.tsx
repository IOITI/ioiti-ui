import { Alert, AlertDescription, AlertTitle, Button, KpiGrid, KpiTile } from 'ioiti-ui'
import { useState } from 'react'

export default function AlertUnderACondition() {
  const [open, setOpen] = useState(true)
  return (
    <div className="space-y-4">
      {!open && (
        <Alert tone="warning">
          <AlertTitle>The shop is closed</AlertTitle>
          <AlertDescription>New orders wait until it opens again.</AlertDescription>
        </Alert>
      )}
      <KpiGrid columns={2}>
        <KpiTile label="Orders today" value="182" />
        <KpiTile label="To prepare" value="24" />
      </KpiGrid>
      <Button size="sm" variant="outline" onClick={() => setOpen(!open)}>
        {open ? 'Close the shop' : 'Open the shop'}
      </Button>
    </div>
  )
}
