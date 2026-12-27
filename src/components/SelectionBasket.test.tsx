import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ToastInsetContext } from './toast-context.js'
import { SelectionBasket } from './ui/selection-basket.js'
import type { SelectionBasketProps } from './ui/selection-basket.js'

describe('SelectionBasket', () => {
  it('has the toasts above it at the foot of the page or of the window, while something is selected', () => {
    const insets = new Map<string, number>()
    const lift = (key: string, inset: number) => void insets.set(key, inset)
    const basket = (props: Partial<SelectionBasketProps>) => (
      <ToastInsetContext.Provider value={lift}>
        <SelectionBasket selectedCount={2} {...props} />
      </ToastInsetContext.Provider>
    )
    /** What the toasts are told to clear: jsdom lays nothing out, and the gap under the bar is all that is left. */
    const cleared = () => Math.max(...insets.values())
    const { rerender } = render(basket({ mode: 'sticky' }))
    expect(cleared()).toBe(16)
    rerender(basket({ mode: 'sticky', selectedCount: 0 }))
    expect(cleared()).toBe(0)
    rerender(basket({ mode: 'fixed' }))
    expect(cleared()).toBe(16)
    // In a frame of the page's, or under a list, it is at no foot.
    for (const mode of ['contained', 'inline'] as const) {
      rerender(basket({ mode }))
      expect(cleared()).toBe(0)
    }
  })
})
