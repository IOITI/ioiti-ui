// @vitest-environment node
import { describe, expect, it } from 'vitest'

import { blockFor, blockIn, END, START, withBlock } from './block.js'

const places = { guide: 'node_modules/ioiti-ui/dist/guide', package: 'node_modules/ioiti-ui' }
const block = blockFor('## ioiti-ui\n\nRead `{guide}/components/<Name>.md`, then `{package}/CHANGELOG.md`.\n', places)

describe('the guide\'s block', () => {
  it('names the guide and the package where the file that holds it finds them', () => {
    expect(block).toBe(
      `${START}\n\n## ioiti-ui\n\nRead \`node_modules/ioiti-ui/dist/guide/components/<Name>.md\`, then \`node_modules/ioiti-ui/CHANGELOG.md\`.\n\n${END}`,
    )
    expect(blockFor('`{guide}/a` `{guide}/b`', { guide: 'ui/node_modules/ioiti-ui/dist/guide', package: 'ui/node_modules/ioiti-ui' })).toContain(
      '`ui/node_modules/ioiti-ui/dist/guide/a` `ui/node_modules/ioiti-ui/dist/guide/b`',
    )
  })

  it('is a file of its own where there is none, or an empty one', () => {
    expect(withBlock(undefined, block)).toBe(`${block}\n`)
    expect(withBlock('\n', block)).toBe(`${block}\n`)
  })

  it('goes at the end of a file that holds none, the file\'s own words kept', () => {
    const written = withBlock('# My App\n\nIts own rules.\n\n\n', block)
    expect(written).toBe(`# My App\n\nIts own rules.\n\n${block}\n`)
    expect(blockIn(written)).toBe(block)
  })

  it('takes the place of the one a file holds, and changes nothing outside its marks', () => {
    const before = `# My App\n\n${blockFor('An older guide, of $1 and $& signs.', places)}\n\n## After\n\nKept.\n`
    const after = withBlock(before, block)
    expect(after).toBe(`# My App\n\n${block}\n\n## After\n\nKept.\n`)
    // Written twice, the same file.
    expect(withBlock(after, block)).toBe(after)
  })

  it('finds no block where there is none, or one that does not end', () => {
    expect(blockIn('# My App\n')).toBeUndefined()
    expect(blockIn(`# My App\n\n${START}\n\nwords`)).toBeUndefined()
  })
})
