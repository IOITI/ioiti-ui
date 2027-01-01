import { Button, TopologyMap } from 'ioiti-ui'
import type { TopologyLink, TopologyNode } from 'ioiti-ui'
import { Database, Server } from 'lucide-react'
import { useState } from 'react'

const store: TopologyNode = { id: 'store', name: 'Orders', icon: <Database />, status: 'ok', details: ['3 copies'], row: 1 }

const MOMENTS: { nodes: TopologyNode[]; links: TopologyLink[] }[] = [
  {
    nodes: [
      { id: 'paris', name: 'Paris', icon: <Server />, status: 'ok', statusLabel: 'Leads', details: ['Since 08:42'] },
      { id: 'lyon', name: 'Lyon', icon: <Server />, status: 'ok', statusLabel: 'Follows', details: ['0.2 s behind'] },
      store,
    ],
    links: [
      { from: 'paris', to: 'lyon', status: 'ok', label: '9 ms', directed: true },
      { from: 'paris', to: 'store', status: 'ok', label: '2 ms' },
    ],
  },
  {
    nodes: [
      { id: 'paris', name: 'Paris', icon: <Server />, status: 'down', statusLabel: 'Lost', details: ['Since 09:12'] },
      { id: 'lyon', name: 'Lyon', icon: <Server />, status: 'ok', statusLabel: 'Leads', details: ['Since 09:12'] },
      store,
    ],
    links: [
      { from: 'paris', to: 'lyon', status: 'down', label: 'cut', directed: true },
      { from: 'lyon', to: 'store', status: 'ok', label: '3 ms' },
    ],
  },
  {
    nodes: [
      { id: 'lyon', name: 'Lyon', icon: <Server />, status: 'ok', statusLabel: 'Leads', details: ['Since 09:12'] },
      { id: 'lille', name: 'Lille', icon: <Server />, status: 'ok', statusLabel: 'Follows', details: ['Just joined'] },
      store,
    ],
    links: [
      { from: 'lyon', to: 'lille', status: 'ok', label: '11 ms', directed: true },
      { from: 'lyon', to: 'store', status: 'ok', label: '3 ms' },
    ],
  },
]

export default function TopologyMapAChange() {
  const [at, setAt] = useState(0)
  return (
    <div className="max-w-3xl space-y-4">
      <Button size="sm" variant="outline" onClick={() => setAt((at + 1) % MOMENTS.length)}>
        {['Paris is lost', 'Lille takes its place', 'Start again'][at]}
      </Button>
      <TopologyMap label="The servers of the shop" {...MOMENTS[at]} />
    </div>
  )
}
