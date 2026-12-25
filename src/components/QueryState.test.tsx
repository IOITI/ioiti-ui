import { keepPreviousData, QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { describe, expect, expectTypeOf, it } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { IoitiProvider } from './IoitiProvider.js'
import { QueryState } from './status.js'
import type { QueryLike } from './status.js'

function Page({
  isPending,
  hasData,
  error = null,
  aside = false,
}: {
  isPending: boolean
  hasData: boolean
  error?: Error | null
  aside?: boolean
}) {
  return (
    <main className="space-y-6">
      {aside && <aside>Filters</aside>}
      <QueryState isPending={isPending} error={error} hasData={hasData} skeleton={<p>Loading the orders</p>}>
        <h2>Orders</h2>
        <p>Three open</p>
      </QueryState>
      <footer>Totals</footer>
    </main>
  )
}

describe('QueryState', () => {
  it('shows the skeleton while nothing has arrived', () => {
    render(<Page isPending hasData={false} />)

    expect(screen.getByText('Loading the orders')).toBeInTheDocument()
    expect(screen.queryByText('Orders')).not.toBeInTheDocument()
  })

  it('fades in what arrives where the skeleton was, each part one of the page\'s own, as if there from the start', () => {
    const { rerender } = render(<Page isPending hasData={false} />)
    rerender(<Page isPending={false} hasData />)

    const main = screen.getByRole('main')
    // No box of its own: a column's margins (space-y), its gaps, a grid's cells apply to each part.
    expect(screen.getByText('Orders').parentElement).toBe(main)
    expect(screen.getByText('Three open').parentElement).toBe(main)
    expect(screen.getByText('Orders')).toHaveClass('animate-reveal')
    expect(screen.getByText('Three open')).toHaveClass('animate-reveal')
    expect(screen.getByText('Totals')).not.toHaveClass('animate-reveal')
    expect(main.querySelector('template')).toBeNull()
  })

  it('keeps no trace of the fade once it has run', () => {
    const { rerender } = render(<Page isPending hasData={false} />)
    rerender(<Page isPending={false} hasData />)

    const title = screen.getByText('Orders')
    fireEvent.animationEnd(screen.getByText('Three open')) // another part's end
    expect(title).toHaveClass('animate-reveal')
    fireEvent.animationEnd(title)
    expect(title).not.toHaveClass('animate-reveal')
  })

  it('waits on for its own data when another part of the page changes meanwhile', async () => {
    const { rerender } = render(<Page isPending hasData={false} />)
    rerender(<Page isPending hasData={false} aside />)
    await Promise.resolve() // the watch reads that change, which is not its own
    rerender(<Page isPending={false} hasData aside />)

    expect(screen.getByText('Orders')).toHaveClass('animate-reveal')
    expect(screen.getByText('Filters')).not.toHaveClass('animate-reveal')
  })

  it('reveals nothing once it is gone', async () => {
    const { rerender } = render(
      <main>
        <Page isPending hasData={false} />
      </main>,
    )
    rerender(
      <main>
        <section>Another page</section>
      </main>,
    )
    await Promise.resolve()

    expect(screen.getByText('Another page')).not.toHaveClass('animate-reveal')
  })

  it('shows what is there from the start as it is', () => {
    render(<Page isPending={false} hasData />)

    expect(screen.getByText('Orders').parentElement).toBe(screen.getByRole('main'))
  })

  it('keeps what is shown when a refresh fails, and says so above it', () => {
    render(<Page isPending={false} hasData error={new Error('The server does not answer')} />)

    expect(screen.getByRole('alert')).toHaveTextContent('Could not refresh: showing the last data received')
    expect(screen.getByText('Three open')).toBeInTheDocument()
  })

  it('draws a box around what it shows only when the page gives it classes', () => {
    render(
      <main className="space-y-6">
        <QueryState isPending={false} hasData className="flex flex-col gap-6">
          <h2>Orders</h2>
          <p>Three open</p>
        </QueryState>
        <footer>Totals</footer>
      </main>,
    )

    const box = screen.getByText('Orders').parentElement!
    expect(box).not.toBe(screen.getByRole('main'))
    expect(box).toHaveClass('flex', 'flex-col', 'gap-6')
    expect(box).not.toHaveClass('contents')
    expect(box.parentElement).toBe(screen.getByRole('main'))
  })
})

interface Run {
  id: string
  name: string
}

/** A server, made up: each answer a promise the test settles. */
function server<T>() {
  const asked: { resolve: (value: T) => void; reject: (error: Error) => void }[] = []
  return {
    asked,
    fetch: () => new Promise<T>((resolve, reject) => asked.push({ resolve, reject })),
  }
}

function withClient(children: ReactNode, describeError?: (error: unknown) => string | undefined) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return (
    <IoitiProvider describeError={describeError}>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </IoitiProvider>
  )
}

describe('QueryState given a query', () => {
  it('waits, then hands its data to its children, typed and never undefined', async () => {
    const runs = server<Run[]>()
    function Runs() {
      const query = useQuery({ queryKey: ['runs'], queryFn: runs.fetch })
      return (
        <main>
          <QueryState query={query} skeleton={<p>Loading the runs</p>}>
            {(data) => {
              expectTypeOf(data).toEqualTypeOf<Run[]>()
              return <ul>{data.map((run) => <li key={run.id}>{run.name}</li>)}</ul>
            }}
          </QueryState>
        </main>
      )
    }
    render(withClient(<Runs />))

    expect(screen.getByText('Loading the runs')).toBeInTheDocument()
    await act(async () => runs.asked[0].resolve([{ id: 'a', name: 'Kernel room' }]))

    expect(await screen.findByText('Kernel room')).toBeInTheDocument()
    expect(screen.queryByText('Loading the runs')).not.toBeInTheDocument()
    // A box that lays nothing out: its parts keep their place in the page's column.
    expect(screen.getByRole('list').parentElement).toHaveClass('contents')
    expect(screen.getByRole('list').parentElement?.parentElement).toBe(screen.getByRole('main'))
  })

  it('shows the page\'s words when the data holds nothing', async () => {
    const empty: QueryLike<string[]> = { isPending: false, error: null, data: [] }
    const page: QueryLike<{ items: string[] }> = { isPending: false, error: null, data: { items: [] } }
    render(
      <>
        <QueryState query={empty} empty={<p>No run yet</p>}>
          <p>The runs</p>
        </QueryState>
        <QueryState query={page} empty={<p>No order yet</p>} isEmpty={(data) => data.items.length === 0}>
          <p>The orders</p>
        </QueryState>
      </>,
    )

    expect(screen.getByText('No run yet')).toBeInTheDocument()
    expect(screen.getByText('No order yet')).toBeInTheDocument()
    expect(screen.queryByText('The runs')).not.toBeInTheDocument()
    expect(screen.queryByText('The orders')).not.toBeInTheDocument()
  })

  it('says a failure as the application says it, and asks again when told to', async () => {
    const user = userEvent.setup()
    const runs = server<Run[]>()
    function Runs() {
      const query = useQuery({ queryKey: ['runs'], queryFn: runs.fetch })
      return (
        <QueryState query={query}>
          {(data) => <p>{data.length} runs</p>}
        </QueryState>
      )
    }
    const conflict = Object.assign(new Error('HTTP 409'), { status: 409 })
    render(withClient(<Runs />, (error) => ((error as { status?: number }).status === 409 ? 'Changed by someone else meanwhile.' : undefined)))
    await act(async () => runs.asked[0].reject(conflict))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Could not load')
    expect(alert).toHaveTextContent('Changed by someone else meanwhile.')
    await expectAccessible()
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(runs.asked).toHaveLength(2)
    await act(async () => runs.asked[1].resolve([{ id: 'a', name: 'Kernel room' }]))
    expect(await screen.findByText('1 runs')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
  })

  it('dims what is there, said busy, while the next answer comes, and draws none of it again', async () => {
    const user = userEvent.setup()
    const answers = server<Run[]>()
    const drawn: string[] = []
    function Row({ run }: { run: Run }) {
      const [id] = useState(() => {
        drawn.push(run.id)
        return run.id
      })
      return <p>{id}</p>
    }
    function Runs() {
      const [page, setPage] = useState(1)
      const query = useQuery({ queryKey: ['runs', page], queryFn: answers.fetch, placeholderData: keepPreviousData })
      return (
        <main>
          <button type="button" onClick={() => setPage(2)}>Next page</button>
          <QueryState query={query}>
            {(data) => (
              <section aria-label="Runs">
                {data.map((run) => <Row key={run.id} run={run} />)}
              </section>
            )}
          </QueryState>
        </main>
      )
    }
    render(withClient(<Runs />))
    await act(async () => answers.asked[0].resolve([{ id: 'a', name: 'A' }]))
    const box = (await screen.findByRole('region', { name: 'Runs' })).parentElement!
    expect(box).not.toHaveAttribute('aria-busy')

    await user.click(screen.getByRole('button', { name: 'Next page' }))

    await waitFor(() => expect(box).toHaveAttribute('aria-busy', 'true'))
    expect(box).toHaveClass('*:opacity-60')
    // In a fade, for whose time alone its parts take a transition over their own.
    expect(box).toHaveAttribute('data-dimming')
    await waitFor(() => expect(box).not.toHaveAttribute('data-dimming'))
    expect(screen.getByText('a')).toBeInTheDocument()
    await act(async () => answers.asked[1].resolve([{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }]))
    await waitFor(() => expect(box).not.toHaveAttribute('aria-busy'))
    expect(box).not.toHaveClass('*:opacity-60')
    expect(box).toHaveAttribute('data-dimming')
    // The same box, and the row that was there drawn once: only the new one is.
    expect(screen.getByRole('region', { name: 'Runs' }).parentElement).toBe(box)
    expect(drawn).toEqual(['a', 'b'])
  })

  it('gives its box the page\'s classes: another display is a box of its own, still dimmed while the next answer comes', async () => {
    const user = userEvent.setup()
    const answers = server<Run[]>()
    function Runs({ className }: { className: string }) {
      const [page, setPage] = useState(1)
      const query = useQuery({ queryKey: ['runs', className, page], queryFn: answers.fetch, placeholderData: keepPreviousData })
      return (
        <main className="space-y-6">
          <button type="button" onClick={() => setPage(2)}>Next page of {className}</button>
          <QueryState query={query} className={className}>
            {(data) => <p>{data.length} runs in {className}</p>}
          </QueryState>
          <footer>Kept elsewhere</footer>
        </main>
      )
    }
    render(withClient(<Runs className="flex flex-col gap-6" />))
    await act(async () => answers.asked[0].resolve([{ id: 'a', name: 'A' }]))
    const box = (await screen.findByText('1 runs in flex flex-col gap-6')).parentElement!
    // A column of its own: `contents` dropped, so the column's margin reaches it.
    expect(box).toHaveClass('flex', 'flex-col', 'gap-6')
    expect(box).not.toHaveClass('contents')

    await user.click(screen.getByRole('button', { name: 'Next page of flex flex-col gap-6' }))
    await waitFor(() => expect(box).toHaveAttribute('aria-busy', 'true'))
    expect(box).toHaveClass('flex', '*:opacity-60')
    await act(async () => answers.asked[1].resolve([{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }]))
    await waitFor(() => expect(box).not.toHaveAttribute('aria-busy'))
    expect(screen.getByText('2 runs in flex flex-col gap-6').parentElement).toBe(box)
  })

  it('keeps its box laying nothing out when the page\'s classes give no display', async () => {
    const answers = server<Run[]>()
    function Runs() {
      const query = useQuery({ queryKey: ['runs'], queryFn: answers.fetch })
      return <QueryState query={query} className="space-y-2">{(data) => <p>{data.length} runs</p>}</QueryState>
    }
    render(withClient(<Runs />))
    await act(async () => answers.asked[0].resolve([]))
    const box = (await screen.findByText('0 runs')).parentElement!
    expect(box).toHaveClass('contents', 'space-y-2')
  })
})

describe('QueryState given several queries', () => {
  it('waits for each, then hands their data on as a tuple, each typed', async () => {
    const runs = server<Run[]>()
    const total = server<number>()
    function Both() {
      const first = useQuery({ queryKey: ['runs'], queryFn: runs.fetch })
      const second = useQuery({ queryKey: ['total'], queryFn: total.fetch })
      return (
        <QueryState queries={[first, second]} skeleton={<p>Loading</p>}>
          {([list, count]) => {
            expectTypeOf(list).toEqualTypeOf<Run[]>()
            expectTypeOf(count).toEqualTypeOf<number>()
            return <p>{list.length} of {count}</p>
          }}
        </QueryState>
      )
    }
    render(withClient(<Both />))
    await act(async () => runs.asked[0].resolve([{ id: 'a', name: 'A' }]))

    // One is there, the other is not: still waiting.
    expect(screen.getByText('Loading')).toBeInTheDocument()
    await act(async () => total.asked[0].resolve(12))
    expect(await screen.findByText('1 of 12')).toBeInTheDocument()
  })

  it('says the first failure, whichever query it is, even while another waits', async () => {
    const runs = server<Run[]>()
    const total = server<number>()
    function Both() {
      const first = useQuery({ queryKey: ['runs'], queryFn: runs.fetch })
      const second = useQuery({ queryKey: ['total'], queryFn: total.fetch })
      return (
        <QueryState queries={[first, second]} skeleton={<p>Loading</p>}>
          <p>Both</p>
        </QueryState>
      )
    }
    render(withClient(<Both />))
    await act(async () => total.asked[0].reject(new Error('The total could not be counted')))

    expect(await screen.findByRole('alert')).toHaveTextContent('The total could not be counted')
    expect(screen.queryByText('Loading')).not.toBeInTheDocument()
  })
})
