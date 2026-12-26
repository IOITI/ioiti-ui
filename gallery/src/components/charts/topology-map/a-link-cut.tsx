import { TopologyMap } from 'ioiti-ui'
import { Server } from 'lucide-react'

export default function TopologyMapALinkCut() {
  return (
    <TopologyMap
      className="max-w-3xl"
      label="The servers of the shop"
      nodes={[
        { id: 'paris', name: 'Paris', icon: <Server />, status: 'ok', statusLabel: 'Leads', details: ['Since 08:42'] },
        { id: 'lyon', name: 'Lyon', icon: <Server />, status: 'warning', statusLabel: 'Behind', details: ['Copying again'], row: 1 },
        { id: 'lille', name: 'Lille', icon: <Server />, status: 'down', statusLabel: 'Lost', details: ['Since 09:12'], row: 1 },
      ]}
      links={[
        { from: 'paris', to: 'lyon', status: 'warning', statusLabel: 'Slow', label: '40 s behind', directed: true },
        { from: 'paris', to: 'lille', status: 'down', statusLabel: 'Cut', directed: true },
        { from: 'lyon', to: 'lille', status: 'down', statusLabel: 'Cut' },
      ]}
    />
  )
}
