// The documents of the Markdown examples, as an application's files hold them: a page of a shop's own guide, and a release's
// notes.

/** A page of the guide: its steps, a table, a callout, a picture, links to the page beside it and to another site. */
export const RETURNS = `## Take a return

A customer has **30 days** to send an order back, from the day it was delivered.

1. Open the order, then press **Return**.
2. Choose what comes back:
   - the whole order, or some of its lines;
   - a reason for each.
3. Send the label, from the order or from a terminal:

   \`\`\`shell
   orders return IT-1042 --label
   \`\`\`

> [!IMPORTANT]
> The refund leaves once the parcel is scanned at the workshop, never before.

## What is refunded

| Sent back | Refunded | Its delivery |
| --- | --: | :-: |
| The whole order | 100 % | Yes |
| Some of its lines | Their price | No |
| A gift card | Nothing | No |

### Something damaged

Ask for a photo before the label is sent: see [what the carrier pays](carrier.md) and [its terms](https://example.com/terms).
`

/** The page's five sorts of callouts. */
export const CALLOUTS = `> [!NOTE]
> Prices are kept with their taxes, \`total\` included.

> [!TIP]
> Press **R** on an order to open its return.

> [!IMPORTANT]
> A refund needs the parcel's number.

> [!WARNING]
> A label is paid for once it is printed.

> [!CAUTION]
> An order removed cannot be brought back.
`

/** What a release changed, to show in a panel. */
export const NOTES = `### Added

- **Returns** by line, each with its reason.
- \`orders return\` takes \`--label\`.

### Fixed

- The total of an order whose last line was removed, see [the orders](/).
`

const chart = (paper: string, words: string, line: string, bar: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="250" viewBox="0 0 720 250" font-family="system-ui,sans-serif" font-size="13">` +
      `<rect width="720" height="250" fill="${paper}"/><text x="24" y="32" fill="${words}" font-weight="600">Returns, by month</text>` +
      [38, 52, 44, 81, 67, 40]
        .map((height, index) => {
          const x = 24 + index * 114
          return (
            `<rect x="${x}" y="${208 - height * 1.6}" width="84" height="${height * 1.6}" rx="6" fill="${bar}"/>` +
            `<text x="${x + 42}" y="${198 - height * 1.6}" fill="${words}" text-anchor="middle">${height}</text>` +
            `<text x="${x + 42}" y="230" fill="${line}" text-anchor="middle">${['May', 'June', 'July', 'August', 'September', 'October'][index]}</text>`
          )
        })
        .join('') +
      `</svg>`,
  )}`

/** A document with a picture, and the picture as the application serves it: one for each theme, at its size. */
export const REPORT = `August had twice the returns of May: the summer sale, then its sizes.

![Returns by month, from 38 in May to 81 in August](returns.svg "Six months of returns")
`
export const PICTURE = { src: chart('#ffffff', '#171717', '#737373', '#93c5fd'), dark: chart('#171717', '#f5f5f5', '#a3a3a3', '#1d4ed8'), width: 720, height: 250 }
