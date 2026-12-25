import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Freshness } from '../components/Freshness.js'
import { QueryState, SignedValue } from '../components/status.js'

const EVERY = 5_000

function Page({ queryFn }: { queryFn: () => Promise<{ change: number }> }) {
  const day = useQuery({ queryKey: ['day'], queryFn, refetchInterval: EVERY, retry: false })
  return (
    <>
      <Freshness query={day} every={EVERY} />
      <QueryState query={day} every={EVERY}>
        {({ change }) => <SignedValue value={change} kind="percent" />}
      </QueryState>
    </>
  )
}

const state = () => document.querySelector<HTMLElement>('[data-freshness]')?.dataset.freshness
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

beforeEach(() => {
  vi.useFakeTimers({ now: Date.parse('2026-12-25T10:00:00Z') })
})

afterEach(() => {
  vi.useRealTimers()
})

describe('a query TanStack Query asks again and again', () => {
  it('is live and beats at each answer, one that says the same included; late, then cut off once it answers no more', async () => {
    let answers = true
    const queryFn = vi.fn(() => (answers ? Promise.resolve({ change: 2.5 }) : new Promise<never>(() => {})))
    render(
      <QueryClientProvider client={new QueryClient()}>
        <Page queryFn={queryFn} />
      </QueryClientProvider>,
    )
    expect(state()).toBe('waiting')
    await wait(10)
    expect(state()).toBe('live')
    const beats = () => document.querySelectorAll('[data-beat]').length
    const ends = () => act(() => void document.querySelector('[data-beat]')!.dispatchEvent(new Event('webkitAnimationEnd', { bubbles: true })))
    expect(beats()).toBe(1)
    ends()

    for (let answer = 2; answer <= 4; answer++) {
      await wait(EVERY + 10)
      expect(queryFn).toHaveBeenCalledTimes(answer)
      expect(beats()).toBe(1)
      ends()
    }
    expect(state()).toBe('live')

    answers = false
    await wait(2 * EVERY + 1_000)
    expect(state()).toBe('late')
    expect(screen.getByText('+2.50%')).toHaveClass('text-muted-foreground')
    await wait(4 * EVERY)
    expect(state()).toBe('cut')
  })

  it('is cut off as soon as it fails, and live again at its next answer', async () => {
    let fails = false
    render(
      <QueryClientProvider client={new QueryClient()}>
        <Page queryFn={() => (fails ? Promise.reject(new Error('503')) : Promise.resolve({ change: 2.5 }))} />
      </QueryClientProvider>,
    )
    await wait(10)
    fails = true
    await wait(EVERY + 10)
    expect(state()).toBe('cut')
    expect(screen.getByRole('alert')).toHaveTextContent('Could not refresh')
    expect(screen.getByText('+2.50%')).toHaveClass('text-muted-foreground')

    fails = false
    await wait(EVERY + 10)
    expect(state()).toBe('live')
    expect(screen.getByText('+2.50%')).toHaveClass('text-positive')
  })
})
