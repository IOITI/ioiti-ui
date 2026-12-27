import { Button, DescriptionList, Fold } from 'ioiti-ui'
import { useState } from 'react'

export default function FoldUnderAButton() {
  const [open, setOpen] = useState(false)
  return (
    <div className="max-w-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">Order 2026-0042, three items</p>
        <Button size="sm" variant="outline" aria-expanded={open} aria-controls="fold-order" onClick={() => setOpen(!open)}>
          {open ? 'Hide the items' : 'Show the items'}
        </Button>
      </div>
      <Fold id="fold-order" open={open}>
        <div className="pt-4">
          <DescriptionList
            compressed
            numeric
            items={[
              { term: 'Oak table', details: '€420.00' },
              { term: 'Two chairs', details: '€180.00' },
              { term: 'Delivery', details: '€39.00' },
            ]}
          />
        </div>
      </Fold>
    </div>
  )
}
