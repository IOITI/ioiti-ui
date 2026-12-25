import { act, render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { describe, expect, it } from 'vitest'

import { fakeAnimations } from '../test/animations.js'
import { Unfold } from './Unfold.js'

const message = (words?: string | false) => (
  <StrictMode>
    <Unfold as="p" role="alert">
      {words}
    </Unfold>
  </StrictMode>
)

describe('a message that comes and goes', () => {
  const asked = fakeAnimations(null)

  it('is simply there at first, and so are its next words', () => {
    const { rerender } = render(message('Too short'))
    expect(screen.getByRole('alert')).toHaveTextContent('Too short')
    rerender(message('Too long'))
    expect(screen.getByRole('alert')).toHaveTextContent('Too long')
    expect(asked).toEqual([])
  })

  it('unfolds as it comes, and folds away unread before it is gone', () => {
    const { container, rerender } = render(message())
    expect(container).toBeEmptyDOMElement()
    rerender(message('Too short'))
    expect(asked[0].frames[0]).toMatchObject({ opacity: 0 })
    act(() => asked.at(-1)?.end())

    rerender(message(false))
    // Still seen, no longer heard.
    expect(screen.queryByRole('alert')).toBeNull()
    expect(container).toHaveTextContent('Too short')
    expect(asked.at(-1)?.frames[1]).toMatchObject({ opacity: 0 })
    act(() => asked.at(-1)?.end())
    expect(container).toBeEmptyDOMElement()
  })

  it('comes back from where it was, asked again on its way out', () => {
    const { container, rerender } = render(message('Too short'))
    rerender(message())
    const out = asked.at(-1)
    rerender(message('Too long'))
    expect(screen.getByRole('alert')).toHaveTextContent('Too long')
    expect(out?.cancel).toHaveBeenCalled()
    // Its way out, ended late, takes nothing away.
    act(() => out?.end())
    act(() => asked.at(-1)?.end())
    expect(container).toHaveTextContent('Too long')
  })
})

it('comes and goes at once where nothing can be animated', () => {
  const { container, rerender } = render(message())
  rerender(message('Too short'))
  expect(screen.getByRole('alert')).toHaveTextContent('Too short')
  rerender(message())
  expect(container).toBeEmptyDOMElement()
  rerender(message('Too long'))
  expect(screen.getByRole('alert')).toHaveTextContent('Too long')
})
