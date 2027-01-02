import { InlineMarkdown, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from 'ioiti-ui'

// What a schema says of its fields, in Markdown.
const FIELDS = [
  { name: 'total', about: 'What was paid, **taxes included**, in the order’s currency.' },
  { name: 'status', about: '`open`, `paid` or `refunded`: see [the callouts](#callouts).' },
]

export default function MarkdownOneLine() {
  return (
    <Table aria-label="The fields of an order">
      <TableHead>
        <TableRow>
          <TableHeaderCell>Field</TableHeaderCell>
          <TableHeaderCell>What it holds</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {FIELDS.map(({ name, about }) => (
          <TableRow key={name}>
            <TableCell>{name}</TableCell>
            <TableCell className="text-muted-foreground">
              <InlineMarkdown content={about} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
