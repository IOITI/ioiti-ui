import { TopologyMap } from 'ioiti-ui'

export default function TopologyMapNarrow() {
  return (
    <div className="max-w-xs">
      <TopologyMap
        label="The offices and their network"
        nodes={[
          { id: 'main', name: 'Head office', status: 'ok', details: ['120 people'] },
          { id: 'branch', name: 'Branch', status: 'warning', statusLabel: 'Slow', details: ['14 people'] },
        ]}
        links={[{ from: 'main', to: 'branch', status: 'warning', statusLabel: 'Slow', label: '310 ms' }]}
      />
    </div>
  )
}
