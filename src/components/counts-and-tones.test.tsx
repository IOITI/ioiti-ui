// Counts whose digits roll, states whose mark is drawn as it is reached: never what was there from the start.
import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { fakeAnimations } from '../test/animations.js'
import { CheckList } from './CheckList.js'
import { KpiTile } from './KpiTile.js'
import { ProgressBar } from './ProgressBar.js'
import { InteractiveTimeline } from './ui/interactive-timeline.js'

describe('a count', () => {
  const asked = fakeAnimations(null)
  // jsdom lays nothing out: a line of text, and where its characters are.
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'getClientRects').mockReturnValue([new DOMRect(0, 0, 20, 10)] as unknown as DOMRectList)
    Range.prototype.getBoundingClientRect = () => new DOMRect(0, 0, 10, 10)
  })
  afterEach(() => {
    Reflect.deleteProperty(Range.prototype, 'getBoundingClientRect')
    vi.restoreAllMocks()
  })

  it('rolls the digits that change, and is said once', () => {
    const { rerender } = render(<ProgressBar label="Upload" value={41} max={100} />)
    expect(asked).toHaveLength(0)
    rerender(<ProgressBar label="Upload" value={42} max={100} />)
    expect(asked.length).toBeGreaterThan(0)
    expect(screen.getByRole('progressbar', { name: 'Upload' })).toHaveAttribute('aria-valuetext', '42%')
  })
})

describe('a check that passes', () => {
  const list = (state: 'open' | 'pass') => <CheckList label="Checks" checks={[{ id: 'a', label: 'Tests', state, detail: '' }]} />

  it('is drawn in front of the reader, and only there', () => {
    const { container, rerender } = render(list('pass'))
    expect(container.querySelector('.lucide-circle-check')).not.toBeNull()
    rerender(list('open'))
    rerender(list('pass'))
    expect(container.querySelector('.lucide-circle-check')).toBeNull()
    expect(screen.getByRole('img', { name: 'Passed' })).toBeInTheDocument()
    expect(container.querySelectorAll('svg')).toHaveLength(1)
  })
})

describe('a step that is done', () => {
  it('fades its icon in once its status changes', () => {
    const item = (status: 'in-progress' | 'completed') => <InteractiveTimeline items={[{ id: 'a', title: 'Build', timestamp: '10:00', status }]} />
    const { container, rerender } = render(item('in-progress'))
    expect(container.querySelector('button .starting\\:opacity-0')).toBeNull()
    rerender(item('completed'))
    expect(container.querySelector('button .starting\\:opacity-0')).not.toBeNull()
  })
})

describe('a tile that needs attention', () => {
  it('keeps the box of its tint, clear without a tone', () => {
    const { container, rerender } = render(<KpiTile label="Errors" value="3" />)
    const tint = container.querySelector('[aria-hidden].absolute')
    expect(tint).not.toBeNull()
    rerender(<KpiTile label="Errors" value="30" tone="danger" toneLabel="Failing" />)
    expect(container.querySelector('[aria-hidden].absolute')).toBe(tint)
    expect(tint).toHaveClass('bg-negative/5')
    expect(screen.getByText('Failing')).toHaveClass('starting:opacity-0')
  })
})
