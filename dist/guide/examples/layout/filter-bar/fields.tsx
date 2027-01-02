import { Button, Field, FilterBar, Input, Select } from 'ioiti-ui'
import { Search } from 'lucide-react'
import { useState } from 'react'

const SERVICES = [
  { value: 'all', label: 'Every service' },
  { value: 'api', label: 'API' },
  { value: 'worker', label: 'Worker' },
]
const LEVELS = [
  { value: 'info', label: 'Info and above' },
  { value: 'warning', label: 'Warnings and errors' },
  { value: 'error', label: 'Errors' },
]

export default function FilterBarFields() {
  const [following, setFollowing] = useState(true)
  return (
    // Fields with a label above: their bottoms in a line (align="end"), and named as a group for a screen reader.
    <FilterBar align="end" label="Narrow the log">
      <Field label="Service" className="w-48">
        <Select options={SERVICES} defaultValue="all" />
      </Field>
      <Field label="Level" className="w-48">
        <Select options={LEVELS} defaultValue="info" />
      </Field>
      <Field label="Search" className="min-w-56 flex-1">
        <Input placeholder="A word of the line" leftIcon={<Search />} />
      </Field>
      <Button variant="outline" onClick={() => setFollowing(!following)}>
        {following ? 'Pause updates' : 'Resume updates'}
      </Button>
    </FilterBar>
  )
}
