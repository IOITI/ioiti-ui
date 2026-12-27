import { TopologyMap } from 'ioiti-ui'
import { Database, Server } from 'lucide-react'
import { useState } from 'react'

export default function TopologyMapTwoServers() {
  const [chosen, setChosen] = useState('paris')
  return (
    <TopologyMap
      className="max-w-3xl"
      label="The servers of the shop"
      value={chosen}
      onChange={setChosen}
      nodes={[
        { id: 'paris', name: 'Paris', icon: <Server />, status: 'ok', statusLabel: 'Leads', details: ['Since 08:42', 'Disk 26 %'] },
        { id: 'lyon', name: 'Lyon', icon: <Server />, status: 'ok', statusLabel: 'Ready', details: ['Could take over', 'Disk 24 %'] },
        { id: 'store', name: 'Store', icon: <Database />, status: 'ok', details: ['Answers in 48 ms'], row: 1 },
      ]}
      links={[
        { from: 'paris', to: 'lyon', status: 'ok', label: '0.2 s behind', directed: true },
        { from: 'paris', to: 'store', status: 'ok', label: '1.4 s ago' },
        { from: 'lyon', to: 'store', status: 'ok', label: '0.8 s ago' },
      ]}
    />
  )
}
