import { Markdown } from 'ioiti-ui'
import { createRoot } from 'react-dom/client'

const PAGE = `## Take a return

A customer has **30 days** to send an order back.

1. Open the order, then press **Return**.
2. Send the label:

   \`\`\`shell
   orders return IT-1042 --label
   \`\`\`

> [!WARNING]
> A label is paid for once it is printed.

| Sent back | Refunded |
| --- | --: |
| The whole order | 100 % |
| A gift card | Nothing |
`

createRoot(document.getElementById('root')!).render(
  <div className="p-5">
    <Markdown content={PAGE} />
  </div>,
)
