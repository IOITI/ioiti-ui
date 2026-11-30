import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from '@tanstack/react-query'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest'

import { IoitiProvider } from '../components/IoitiProvider.js'
import { ErrorText } from '../components/messages.js'
import { ToastProvider } from '../components/ToastProvider.js'
import { Button } from '../components/ui/button.js'
import { fr } from '../locales/fr.js'
import { useAction } from './useAction.js'

/** A server, made up: each answer a promise the test settles. */
function server<T>() {
  const asked: { resolve: (value: T) => void; reject: (error: Error) => void }[] = []
  return { asked, fetch: () => new Promise<T>((resolve, reject) => asked.push({ resolve, reject })) }
}

function around(children: ReactNode, { locale, toasts = true }: { locale?: 'fr'; toasts?: boolean } = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  const conflict = (error: unknown) => ((error as { status?: number }).status === 409 ? 'Saved by someone else meanwhile.' : undefined)
  return (
    <IoitiProvider describeError={conflict} {...(locale ? { locale: 'fr-FR', messages: fr } : {})}>
      <QueryClientProvider client={client}>{toasts ? <ToastProvider>{children}</ToastProvider> : children}</QueryClientProvider>
    </IoitiProvider>
  )
}

afterEach(() => vi.restoreAllMocks())

describe('an action (useAction)', () => {
  it("runs the page's own onSuccess first, asks again the queries it changed, stays pending until they came, then says it is done", async () => {
    const user = userEvent.setup()
    const runs = server<string[]>()
    const save = server<{ id: string }>()
    const after = vi.fn()
    function Page() {
      const list = useQuery({ queryKey: ['runs'], queryFn: runs.fetch })
      const action = useAction({
        mutationFn: save.fetch,
        invalidates: [['runs']],
        success: (data) => ({ title: `Run ${data.id} saved` }),
        onSuccess: after,
      })
      expectTypeOf(action.data).toEqualTypeOf<{ id: string } | undefined>()
      return (
        <>
          <p>{list.data?.join(', ') ?? 'none'}</p>
          <Button pending={action.isPending} onClick={() => action.mutate()}>
            Save
          </Button>
        </>
      )
    }
    render(around(<Page />))
    await act(async () => runs.asked[0].resolve(['a']))

    await user.click(screen.getByRole('button', { name: 'Save' }))
    await act(async () => save.asked[0].resolve({ id: 'b' }))

    // Saved, the page told first, but the list is not read again yet: still pending, nothing said.
    await waitFor(() => expect(runs.asked).toHaveLength(2))
    expect(after).toHaveBeenCalledWith({ id: 'b' }, undefined, undefined, expect.anything())
    expect(screen.getByRole('button', { name: /Save/ })).toHaveAttribute('aria-busy', 'true')
    expect(screen.queryByText('Run b saved')).toBeNull()

    await act(async () => runs.asked[1].resolve(['a', 'b']))
    expect(await screen.findByText('a, b')).toBeInTheDocument()
    expect(within(screen.getByRole('status')).getByText('Run b saved')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save' })).not.toHaveAttribute('aria-busy', 'true')
    expect(after).toHaveBeenCalledOnce()
  })

  it('asks again what the answer written into the cache did not settle, by key or by filter, after it is written', async () => {
    const user = userEvent.setup()
    const run = server<{ id: string; name: string }>()
    const list = server<string[]>()
    const save = server<{ id: string; name: string }>()
    function Page() {
      const client = useQueryClient()
      const shown = useQuery({ queryKey: ['run', 'a'], queryFn: run.fetch })
      useQuery({ queryKey: ['run', 'a', 'trades'], queryFn: list.fetch })
      const rename = useAction({
        mutationFn: save.fetch,
        // The run's own page is the answer, written at once; only its list is asked again, not the trades under it.
        onSuccess: (answer) => client.setQueryData(['run', 'a'], answer),
        invalidates: [{ queryKey: ['run'], exact: true }],
      })
      return (
        <>
          <p>{shown.data?.name ?? 'none'}</p>
          <Button onClick={() => rename.mutate()}>Rename</Button>
        </>
      )
    }
    render(around(<Page />))
    await act(async () => {
      run.asked[0].resolve({ id: 'a', name: 'Kernel room' })
      list.asked[0].resolve(['t1'])
    })

    await user.click(screen.getByRole('button', { name: 'Rename' }))
    await act(async () => save.asked[0].resolve({ id: 'a', name: 'Kernel lab' }))

    // The answer shown at once, and nothing of the run asked again: `['run']` exactly is no query here.
    expect(await screen.findByText('Kernel lab')).toBeInTheDocument()
    expect(run.asked).toHaveLength(1)
    expect(list.asked).toHaveLength(1)
  })

  it('says its failure in a toast by default, the error as the application says it, then tells the page', async () => {
    const user = userEvent.setup()
    const save = server<void>()
    const failed = vi.fn()
    function Page() {
      const action = useAction({ mutationFn: save.fetch, failureTitle: 'Not saved', onError: failed })
      return <Button onClick={() => action.mutate()}>Save</Button>
    }
    render(around(<Page />))

    await user.click(screen.getByRole('button', { name: 'Save' }))
    await act(async () => save.asked[0].reject(Object.assign(new Error('HTTP 409'), { status: 409 })))

    const alert = await screen.findByRole('alert')
    expect(within(alert).getByText('Not saved')).toBeInTheDocument()
    expect(within(alert).getByText('Saved by someone else meanwhile.')).toBeInTheDocument()
    expect(failed).toHaveBeenCalledOnce()
  })

  it('leaves its failure to the page when told to: no toast, its error drawn where it was asked', async () => {
    const user = userEvent.setup()
    const save = server<void>()
    function Page() {
      const action = useAction({ mutationFn: save.fetch, failure: 'inline' })
      return (
        <>
          <Button onClick={() => action.mutate()}>Save</Button>
          <ErrorText error={action.error} />
        </>
      )
    }
    render(around(<Page />))

    await user.click(screen.getByRole('button', { name: 'Save' }))
    await act(async () => save.asked[0].reject(new Error('The disk is full')))

    expect(await screen.findByText('The disk is full')).toBeInTheDocument()
    expect(screen.getAllByRole('alert').filter((each) => each.textContent !== '')).toHaveLength(1)
  })

  it('reads again, once it failed, what changed meanwhile: the page told first, pending until it came, its error with the newer data', async () => {
    const user = userEvent.setup()
    const rules = server<string[]>()
    const save = server<void>()
    const failed = vi.fn()
    function Page() {
      const list = useQuery({ queryKey: ['rules'], queryFn: rules.fetch })
      const action = useAction({
        mutationFn: save.fetch,
        invalidates: [['rules']],
        invalidatesOnFailure: [['rules']],
        failure: 'inline',
        onError: failed,
      })
      return (
        <>
          <p>{list.data?.join(', ') ?? 'none'}</p>
          <Button pending={action.isPending} onClick={() => action.mutate()}>
            Save
          </Button>
          <ErrorText error={action.error} />
        </>
      )
    }
    render(around(<Page />))
    await act(async () => rules.asked[0].resolve(['a']))

    await user.click(screen.getByRole('button', { name: 'Save' }))
    await act(async () => save.asked[0].reject(Object.assign(new Error('HTTP 409'), { status: 409 })))

    // Refused: the page told, the rules asked again, and the action pending until they came, its error not yet drawn.
    await waitFor(() => expect(rules.asked).toHaveLength(2))
    expect(failed).toHaveBeenCalledOnce()
    expect(screen.getByRole('button', { name: /Save/ })).toHaveAttribute('aria-busy', 'true')
    expect(screen.queryByText('Saved by someone else meanwhile.')).toBeNull()

    await act(async () => rules.asked[1].resolve(['a', 'b']))
    expect(await screen.findByText('a, b')).toBeInTheDocument()
    expect(await screen.findByText('Saved by someone else meanwhile.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save' })).not.toHaveAttribute('aria-busy', 'true')
  })

  it('reads again only what its function names for that error, and nothing after a success', async () => {
    const user = userEvent.setup()
    const rules = server<string[]>()
    const save = server<void>()
    // Typed, so that the action's error is still inferred from what it does (an untyped mock would make it `any`).
    const failed = vi.fn<(error: Error) => void>()
    const saved = vi.fn<() => void>()
    function Page() {
      useQuery({ queryKey: ['rules'], queryFn: rules.fetch })
      const action = useAction({
        mutationFn: save.fetch,
        failureTitle: 'Not saved',
        invalidatesOnFailure: (error) => ((error as { status?: number }).status === 409 ? [['rules']] : []),
        onSuccess: saved,
        onError: failed,
      })
      expectTypeOf(action.error).toEqualTypeOf<Error | null>()
      return <Button onClick={() => action.mutate()}>Save</Button>
    }
    render(around(<Page />))
    await act(async () => rules.asked[0].resolve(['a']))

    // Done: nothing read again.
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await act(async () => save.asked[0].resolve())
    await waitFor(() => expect(saved).toHaveBeenCalledOnce())
    expect(rules.asked).toHaveLength(1)

    // Refused as changed meanwhile: said at once, while the rules are asked again.
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await act(async () => save.asked[1].reject(Object.assign(new Error('HTTP 409'), { status: 409 })))
    expect(await screen.findByText('Saved by someone else meanwhile.')).toBeInTheDocument()
    await waitFor(() => expect(rules.asked).toHaveLength(2))
    await act(async () => rules.asked[1].resolve(['a', 'b']))

    // Another failure: nothing read again.
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await act(async () => save.asked[2].reject(new Error('The disk is full')))
    await waitFor(() => expect(failed).toHaveBeenCalledTimes(2))
    expect(rules.asked).toHaveLength(2)
  })

  it("says its failure in the provider's language where the page names it nothing", async () => {
    const user = userEvent.setup()
    const save = server<void>()
    function Page() {
      const action = useAction({ mutationFn: save.fetch })
      return <Button onClick={() => action.mutate()}>Enregistrer</Button>
    }
    render(around(<Page />, { locale: 'fr' }))

    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))
    await act(async () => save.asked[0].reject(new Error('Disque plein')))

    expect(within(await screen.findByRole('alert')).getByText('Non effectué')).toBeInTheDocument()
  })

  it('tells the developer where nothing can say its outcome', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    function Page() {
      useAction({ mutationFn: async () => {} })
      return null
    }
    render(around(<Page />, { toasts: false }))

    expect(warn).toHaveBeenCalledWith(expect.stringContaining('no ToastProvider is around it'))
  })
})
