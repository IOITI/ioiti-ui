import { CheckList, DescriptionList, TabPanel, Tabs } from 'ioiti-ui'
import { useState } from 'react'

const VIEWS = [
  { id: 'summary', label: 'Summary' },
  { id: 'lines', label: 'Lines', badge: 4 },
  { id: 'history', label: 'History' },
]

export default function TabsPanel() {
  const [view, setView] = useState('summary')
  return (
    <div className="flex flex-col gap-4">
      <Tabs label="Views of the order" renderContent={false} tabs={VIEWS} value={view} onChange={setView} />
      <TabPanel tabs={VIEWS} value={view}>
        {view === 'summary' && (
          <DescriptionList
            items={[
              { term: 'Customer', details: 'Acme' },
              { term: 'Total', details: '€1,840.00' },
            ]}
          />
        )}
        {view === 'lines' && (
          <DescriptionList
            items={[
              { term: 'Paper, A4', details: '2 boxes' },
              { term: 'Stapler', details: '1' },
              { term: 'Pens, black', details: '1 box' },
              { term: 'Envelopes', details: '3 packs' },
            ]}
          />
        )}
        {view === 'history' && (
          <CheckList
            label="What happened to the order"
            checks={[
              { id: 'placed', label: 'Placed', state: 'pass', detail: 'On 26 October at 09:12.' },
              { id: 'paid', label: 'Paid', state: 'pass', detail: 'By card, a minute later.' },
              { id: 'packed', label: 'Packed', state: 'open', detail: 'One line is missing.' },
            ]}
          />
        )}
      </TabPanel>
    </div>
  )
}
