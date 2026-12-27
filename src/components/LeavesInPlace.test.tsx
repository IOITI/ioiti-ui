import { render, screen, waitFor } from '@testing-library/react'
import { AnimatePresence, motion } from 'framer-motion'
import { createRef } from 'react'
import type { Ref } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { LeavesInPlace } from './LeavesInPlace.js'

// jsdom lays nothing out: each word stands 12 px from the left and 7 from the top, as large as its own style says.
const stands = () => {
  vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockReturnValue(12)
  vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(7)
}
afterEach(() => vi.restoreAllMocks())

const shown = (word: string, ref?: Ref<HTMLSpanElement>) => (
  <div data-testid="box">
    <AnimatePresence initial={false}>
      <LeavesInPlace key={word}>
        <motion.span ref={ref} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="m-4" style={{ width: 40.5, height: 20 }}>
          {word}
        </motion.span>
      </LeavesInPlace>
    </AnimatePresence>
  </div>
)

describe('LeavesInPlace', () => {
  it('takes what leaves out of what is laid out, where it was and as large, until it is gone', async () => {
    stands()
    const { rerender } = render(shown('Paid'))
    const word = screen.getByText('Paid')
    expect(word.style.position).toBe('')

    rerender(shown('Sent'))
    expect(word.style).toMatchObject({ position: 'absolute', left: '12px', top: '7px', width: '40.5px', height: '20px', margin: '0px' })
    // What comes is laid out as ever.
    expect(screen.getByText('Sent').style.position).toBe('')
    await waitFor(() => expect(word).not.toBeInTheDocument())
  })

  it('is laid out again where it is asked back before it was gone', () => {
    stands()
    const { rerender } = render(shown('Paid'))
    const word = screen.getByText('Paid')
    rerender(shown('Sent'))
    expect(word.style.position).toBe('absolute')
    rerender(shown('Paid'))
    expect(screen.getByText('Paid')).toBe(word)
    for (const each of ['position', 'left', 'top', 'margin']) expect(word.style.getPropertyValue(each)).toBe('')
  })

  it('keeps the ref its child was given', () => {
    const ref = createRef<HTMLSpanElement>()
    render(shown('Paid', ref))
    expect(ref.current).toBe(screen.getByText('Paid'))
  })

  it('adds nothing to the page’s head: at a style sheet there, Safari styles the whole page again', async () => {
    stands()
    const { rerender } = render(shown('Paid'))
    const told = vi.fn()
    const watcher = new MutationObserver(told)
    watcher.observe(document.head, { childList: true, subtree: true })
    rerender(shown('Sent'))
    await waitFor(() => expect(screen.queryByText('Paid')).not.toBeInTheDocument())
    expect(told).not.toHaveBeenCalled()
    expect(watcher.takeRecords()).toEqual([])
    watcher.disconnect()
  })
})
