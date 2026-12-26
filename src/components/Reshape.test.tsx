import { act, fireEvent, render, screen } from '@testing-library/react'
import { Pause, Play } from 'lucide-react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { fakeAnimations } from '../test/animations.js'
import { ButtonLink } from './ButtonLink.js'
import { IconButton } from './IconButton.js'
import { InlineEdit } from './InlineEdit.js'
import { Button } from './ui/button.js'

const asked = fakeAnimations(null)

// jsdom lays nothing out: a box as wide as its words, 10 px each letter.
beforeEach(() => {
  const real = window.getComputedStyle.bind(window)
  vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => {
    const style = real(element, pseudo)
    return new Proxy(style, {
      get: (of, side) => {
        if (side === 'width') return `${(element.textContent ?? '').length * 10}px`
        if (side === 'height') return element.querySelector('input[type=text]') ? '40px' : '28px'
        const value = Reflect.get(of, side) as unknown
        return typeof value === 'function' ? value.bind(of) : value
      },
    })
  })
})
afterEach(() => vi.restoreAllMocks())

const glides = () => asked.filter(({ frames }) => 'width' in frames[0]).map(({ frames }) => [frames[0].width, frames[1].width])

describe('a button whose words change', () => {
  it('glides to their width as it works, and back', async () => {
    const { rerender } = render(<Button loadingText="Saving the page">Save</Button>)
    expect(glides()).toEqual([])
    rerender(<Button pending loadingText="Saving the page">Save</Button>)
    await act(async () => {})
    expect(glides()).toEqual([['40px', '150px']])
    expect(screen.getByRole('button', { name: 'Saving the page' })).toBeDisabled()
    rerender(<Button loadingText="Saving the page">Save</Button>)
    await act(async () => {})
    expect(glides()[1]).toEqual(['150px', '40px'])
  })

  it('is at its width at once in a table', async () => {
    const row = (pending: boolean) => (
      <table>
        <tbody>
          <tr>
            <td>
              <Button pending={pending} loadingText="Saving the page">Save</Button>
            </td>
          </tr>
        </tbody>
      </table>
    )
    const { rerender } = render(row(false))
    rerender(row(true))
    await act(async () => {})
    expect(glides()).toEqual([])
  })

  it('does so as a link, its words the same', () => {
    const { rerender } = render(<ButtonLink href="/orders">Orders</ButtonLink>)
    rerender(<ButtonLink href="/orders" pending>Orders</ButtonLink>)
    expect(screen.getByRole('link', { name: 'Orders' })).toHaveAttribute('aria-busy', 'true')
  })
})

describe('an icon that becomes another', () => {
  it('fades in, the first one simply there', () => {
    const { rerender } = render(<IconButton label="Play" icon={<Play className="mine" />} />)
    const icon = () => screen.getByRole('button').querySelector('svg')!
    expect(icon()).not.toHaveClass('starting:opacity-0')
    rerender(<IconButton label="Pause" icon={<Pause className="mine" />} />)
    expect(icon()).toHaveClass('starting:opacity-0', 'mine')
  })
})

describe('a value edited in its place', () => {
  it('glides from the height it was read at to its field’s, and back once saved, a check in its pencil’s place', async () => {
    const heights = () => asked.filter(({ frames }) => 'height' in frames[0]).map(({ frames }) => [frames[0].height, frames[1].height])
    render(<InlineEdit label="Name" value="Lyon" onSave={() => {}} />)
    fireEvent.click(screen.getByRole('button'))
    await act(async () => {})
    expect(heights()).toEqual([['28px', '40px']])
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Paris' } })
    await act(async () => {
      fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter' })
    })
    expect(heights()[1]).toEqual(['40px', '28px'])
    expect(screen.getByRole('button').querySelector('.text-positive')).not.toBeNull()
  })
})
