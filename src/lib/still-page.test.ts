import { afterEach, describe, expect, it } from 'vitest'

import { holdPage } from './still-page.js'

afterEach(() => {
  document.body.style.overflow = ''
})

describe('a page held still', () => {
  it('is let go as it was', () => {
    document.body.style.overflow = 'clip'
    const letGo = holdPage()
    expect(document.body.style.overflow).toBe('hidden')
    letGo()
    expect(document.body.style.overflow).toBe('clip')
  })

  it('stays so until the last of what is over it has gone, whichever goes first', () => {
    const menu = holdPage()
    const search = holdPage()
    menu()
    expect(document.body.style.overflow).toBe('hidden')
    // Told twice (an effect run again), it lets go of its own hold alone.
    menu()
    expect(document.body.style.overflow).toBe('hidden')
    search()
    expect(document.body.style.overflow).toBe('')
  })
})
