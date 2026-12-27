// What is held leaves the words around it alone (AGENTS.md, "What is held is written by hand"): each part that is, taken by a
// mouse, then let go of. Only Safari would select them, which e2e/hold.spec.ts asks it.
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { LineChart } from '../components/LineChart.js'
import { SortableList } from '../components/SortableList.js'
import { ToastProvider } from '../components/ToastProvider.js'
import { useToast } from '../components/toast-context.js'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '../components/ui/flysheet.js'

/** What the browser is let do now: start to select words, drag those selected. */
const allowed = () =>
  ['selectstart', 'dragstart'].filter((type) => document.body.dispatchEvent(new Event(type, { bubbles: true, cancelable: true })))
const BOTH = ['selectstart', 'dragstart']

const mouse = { pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0 }
const day = (at: number) => Date.UTC(2026, 9, 1 + at)

function Fails() {
  const toast = useToast()
  return (
    <button type="button" onClick={() => toast({ title: 'The export failed', description: 'Code E-4417', tone: 'danger' })}>
      Export
    </button>
  )
}

/** Takes *part* by a mouse, and lets go of it. */
function expectWordsLeft(part: Element) {
  expect(allowed()).toEqual(BOTH)
  fireEvent.pointerDown(part, mouse)
  expect(allowed()).toEqual([])
  fireEvent.pointerUp(part, mouse)
  expect(allowed()).toEqual(BOTH)
  // Nor once the browser took the pointer away.
  fireEvent.pointerDown(part, mouse)
  fireEvent.pointerCancel(part, mouse)
  expect(allowed()).toEqual(BOTH)
}

describe('what is held by hand leaves the words around it alone', () => {
  it('a toast, by its frame; by its words, a mouse selects them', async () => {
    render(<ToastProvider><Fails /></ToastProvider>)
    await userEvent.click(screen.getByRole('button', { name: 'Export' }))
    const words = await screen.findByText('Code E-4417')
    expectWordsLeft(words.closest('.shadow-elevated')!)
    fireEvent.pointerDown(words, mouse)
    expect(allowed()).toEqual(BOTH)
  })

  it('a stretch of a chart; one where none is chosen is no more than read', () => {
    const chart = (chosen: boolean) => (
      <LineChart
        data={[0, 1, 2, 3].map((at) => ({ t: day(at), orders: at }))}
        series={[{ key: 'orders', label: 'Orders' }]}
        animated={false}
        {...(chosen && { defaultSpan: null })}
      />
    )
    const { container, rerender } = render(chart(true))
    const plot = () => container.querySelector('rect[fill="transparent"]')!
    expectWordsLeft(plot())
    rerender(chart(false))
    fireEvent.pointerDown(plot(), mouse)
    expect(allowed()).toEqual(BOTH)
  })

  it('an item of a list, by its grip', () => {
    render(<SortableList label="Columns" defaultValue={['Orders', 'Returns']} getKey={(name) => name}>{(name) => name}</SortableList>)
    expectWordsLeft(screen.getByRole('button', { name: 'Move Orders' }))
  })

  it('a sheet from the bottom, by its grip', async () => {
    render(
      <Sheet>
        <SheetTrigger>Share</SheetTrigger>
        <SheetContent side="bottom"><SheetTitle>Share the order</SheetTitle></SheetContent>
      </Sheet>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Share' }))
    expectWordsLeft((await screen.findByRole('dialog')).querySelector('.cursor-grab')!)
  })
})
