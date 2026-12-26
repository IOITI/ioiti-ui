// The pieces an application moves its own markup with: ItemList, Fold, Views.
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { Fold } from './Fold.js'
import { ItemList } from './ItemList.js'
import { Views } from './Views.js'

function Tags() {
  const [tags, setTags] = useState(['red', 'green', 'blue'])
  return (
    <ItemList aria-label="Tags">
      {tags.map((tag) => (
        <li key={tag}>
          {tag}
          <button type="button" onClick={() => setTags(tags.filter((each) => each !== tag))}>{`Remove ${tag}`}</button>
        </li>
      ))}
    </ItemList>
  )
}

describe('ItemList', () => {
  it('is a list of the items it is given, whose focus goes on to the one in the place of one that goes', async () => {
    const user = userEvent.setup()
    const { container } = render(<Tags />)
    expect(screen.getByRole('list', { name: 'Tags' }).tagName).toBe('UL')
    await user.click(screen.getByRole('button', { name: 'Remove green' }))
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Remove blue' })).toHaveFocus()
    await expectAccessible(container)
  })

  it('is another element where its items are no list items', () => {
    render(
      <ItemList as="div" data-testid="rows">
        <p key="a">A row</p>
      </ItemList>,
    )
    expect(screen.getByTestId('rows').tagName).toBe('DIV')
  })
})

function Details() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" aria-expanded={open} aria-controls="what" onClick={() => setOpen(!open)}>
        What it changes
      </button>
      <Fold open={open} id="what" className="pt-2">
        <p>The size of an order.</p>
      </Fold>
    </>
  )
}

describe('Fold', () => {
  it('holds what it shows while it is open, and nothing once folded', async () => {
    const user = userEvent.setup()
    const { container } = render(<Details />)
    expect(screen.queryByText('The size of an order.')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button'))
    expect(screen.getByText('The size of an order.').parentElement).toHaveAttribute('id', 'what')
    await expectAccessible(container)
    await user.click(screen.getByRole('button'))
    await waitFor(() => expect(screen.queryByText('The size of an order.')).not.toBeInTheDocument())
  })
})

describe('Views', () => {
  it('shows the view it is given at once, the one before out of reach until it is gone', async () => {
    const view = (value: string) => (
      <Views value={value} order={['day', 'week']} data-testid="views">
        <p>{`The ${value}`}</p>
      </Views>
    )
    const { rerender } = render(view('day'))
    rerender(view('week'))
    expect(screen.getByText('The week')).toBeInTheDocument()
    expect(screen.queryByText('The day')?.closest('[inert]') ?? null).not.toBeNull()
    await waitFor(() => expect(screen.queryByText('The day')).not.toBeInTheDocument())
    expect(screen.getByTestId('views')).toHaveTextContent('The week')
  })
})
