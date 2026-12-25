import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Alert } from './ui/alert.js'
import { Badge } from './ui/badge.js'

/** A badge's frame, around the word it rolls in. */
const badge = (word: string) => screen.getByText(word).closest('.font-sans')

describe("Badge's tones", () => {
  it('are a state’s (StatusTone): info too, drawn as Alert draws it, in each variant', () => {
    render(
      <>
        <Badge tone="info">Imported</Badge>
        <Badge tone="info" variant="solid">
          New
        </Badge>
        <Badge tone="info" variant="outline" dot>
          Synced
        </Badge>
        <Alert tone="info">Prices are updated every night.</Alert>
      </>,
    )
    // Its faint ground and its word: Alert's box.
    expect(badge('Imported')).toHaveClass('bg-info/5', 'text-info')
    expect(screen.getByRole('status')).toHaveClass('bg-info/5', 'text-info', 'border-info/30')
    expect(badge('New')).toHaveClass('bg-info', 'text-background')
    expect(badge('Synced')).toHaveClass('border-info/30', 'text-info')
    expect(badge('Synced')?.querySelector('.rounded-full.bg-info')).not.toBeNull()
  })

  it('keep the others as they were: danger in the negative colour, success in the positive', () => {
    render(
      <>
        <Badge tone="danger">Overdue</Badge>
        <Badge tone="success">Paid</Badge>
        <Badge>Draft</Badge>
      </>,
    )
    expect(badge('Overdue')).toHaveClass('bg-negative/5', 'text-negative')
    expect(badge('Paid')).toHaveClass('bg-positive/5', 'text-positive')
    expect(badge('Draft')).toHaveClass('bg-muted', 'text-text-secondary')
  })
})

describe('a Badge whose state changes', () => {
  // jsdom, which draws nothing, has no `animate`.
  const animate = vi.fn((_frames: Keyframe[]) => ({ cancel: vi.fn(), onfinish: null }))
  beforeEach(() => {
    Element.prototype.animate = animate as unknown as Element['animate']
  })
  afterEach(() => {
    animate.mockClear()
    Reflect.deleteProperty(Element.prototype, 'animate')
  })
  const settled = () => Promise.resolve()

  it('glides to the width of its new word, its colours fading', async () => {
    const { rerender } = render(<Badge style={{ width: 60 }}>Placed</Badge>)
    expect(badge('Placed')).toHaveClass('transition-[color,background-color,border-color]', 'ease-soft')
    rerender(<Badge style={{ width: 92 }}>Being packed</Badge>)
    await settled()
    expect(animate.mock.calls.map(([frames]) => frames)).toEqual([[{ width: '60px' }, { width: '92px' }]])
  })

  it('stays as it is while its word does, whatever draws it again', async () => {
    const { rerender } = render(<Badge style={{ width: 60 }}>Placed</Badge>)
    rerender(
      <Badge tone="info" style={{ width: 80 }}>
        Placed
      </Badge>,
    )
    await settled()
    expect(animate).not.toHaveBeenCalled()
  })

  it('takes its width at once in a table, which would be laid out again at each step', async () => {
    const row = (word: string, width: number) => (
      <table>
        <tbody>
          <tr>
            <td>
              <Badge style={{ width }}>{word}</Badge>
            </td>
          </tr>
        </tbody>
      </table>
    )
    const { rerender } = render(row('Placed', 60))
    rerender(row('Being packed', 92))
    await settled()
    expect(animate).not.toHaveBeenCalled()
  })

  it('draws a check in its dot’s place as what it says ends well, and pings no more', () => {
    const { rerender } = render(
      <Badge dot pulse>
        Being packed
      </Badge>,
    )
    const check = (word: string) => badge(word)?.querySelector('svg path')
    expect(check('Being packed')).toBeNull()
    expect(badge('Being packed')?.querySelector('.animate-ping')).not.toBeNull()

    rerender(
      <Badge dot pulse done>
        Delivered
      </Badge>,
    )
    // Not yet drawn: framer-motion's offset, from a path with nothing of it.
    expect(check('Delivered')).toHaveAttribute('stroke-dasharray', expect.stringMatching(/^0\D/))
    expect(badge('Delivered')?.querySelector('.animate-ping')).toBeNull()
    expect(badge('Delivered')?.querySelector('.bg-muted-foreground, .opacity-0')).toHaveClass('opacity-0')
  })

  it('has its check there at once when it had ended before it was shown', () => {
    render(<Badge done>Delivered</Badge>)
    expect(badge('Delivered')?.querySelector('svg path')).toHaveAttribute('stroke-dasharray', expect.stringMatching(/^1\D/))
  })
})
