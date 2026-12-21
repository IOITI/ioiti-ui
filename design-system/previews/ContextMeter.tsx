import { Button, ContextMeter } from 'ioiti-ui'
import { createRoot } from 'react-dom/client'

createRoot(document.getElementById('root')!).render(
  <div className="max-w-md p-5">
    <ContextMeter
      total={200_000}
      model="Model 2"
      parts={[
        { label: 'Conversation', value: 49_200 },
        { label: 'Tools', value: 24_000 },
        { label: 'System prompt', value: 12_000 },
        { label: 'Memory', value: 6_300 },
        { label: 'Files', value: 3_100 },
      ]}
      action={
        <Button size="sm" variant="secondary">
          Compact
        </Button>
      }
    />
  </div>,
)
