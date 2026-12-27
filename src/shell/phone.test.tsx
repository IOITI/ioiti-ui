import { render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { stubPhone } from '../test/phone.js'
import { usePhone } from './phone.js'

const Window = ({ asked = true }: { asked?: boolean }) => <output>{usePhone(asked) ? 'a phone' : 'a desk'}</output>

afterEach(() => vi.unstubAllGlobals())

describe('the window of a phone', () => {
  it('is told as it changes, and heard no longer than it is asked', () => {
    const phone = stubPhone()
    const { rerender, unmount } = render(<Window />)
    expect(screen.getByText('a phone')).toBeInTheDocument()

    phone.turn(false)
    expect(screen.getByText('a desk')).toBeInTheDocument()
    phone.turn(true)
    expect(screen.getByText('a phone')).toBeInTheDocument()
    expect(phone.listening()).toBe(1)

    rerender(<Window asked={false} />)
    expect(screen.getByText('a desk')).toBeInTheDocument()
    expect(phone.listening()).toBe(0)

    rerender(<Window />)
    expect(phone.listening()).toBe(1)
    unmount()
    expect(phone.listening()).toBe(0)
  })

  it('is a desk’s where nothing says its width: no matchMedia, a server', () => {
    render(<Window />)
    expect(screen.getByText('a desk')).toBeInTheDocument()

    stubPhone()
    expect(renderToString(<Window />)).toContain('a desk')
  })
})
