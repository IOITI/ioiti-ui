// An action of a page, as TanStack Query runs it (useMutation), that says how it went: a toast once it is done, the
// queries it changed asked again before it is, and its failure said, never silent.
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { DefaultError, InvalidateQueryFilters, QueryKey, UseMutationOptions, UseMutationResult } from '@tanstack/react-query'
import { useContext } from 'react'

import { useDescribeError } from '../components/error-context.js'
import { useMessages } from '../components/locale-context.js'
import { ToastContext } from '../components/toast-context.js'
import type { ToastMessage } from '../components/toast-context.js'
import { devWarn } from '../lib/dev.js'

/** What an action says of how it went, beside what TanStack Query's `useMutation` takes. */
export interface ActionOptions<TData, TVariables> {
  /** A toast once it is done ("Saved"): in the success tone unless it says another; or one made of its answer. */
  success?: ToastMessage | ((data: TData, variables: TVariables) => ToastMessage | null | undefined)
  /**
   * The queries it changed, asked again before it is done (after the page's own `onSuccess`, which may have written
   * its answer into them): the button that started it stays pending until the page shows what it made. Their keys
   * (each matched as TanStack Query matches a key: those it begins), filters (`{ queryKey, exact: true }`), or a
   * function of its answer giving them.
   */
  invalidates?: readonly ActionInvalidates[] | ((data: TData, variables: TVariables) => readonly ActionInvalidates[])
  /**
   * Where its failure is said: in a toast (`toast`, the default), its error as the application says it
   * (IoitiProvider's `describeError`); or by the page (`inline`), which draws its `error` (ErrorText, ConfirmAction).
   */
  failure?: 'toast' | 'inline'
  /** The title of the toast its failure is said in ("Not saved"): "Not done" in the provider's language by default. */
  failureTitle?: string
}

/** A query an action changed: its key, or TanStack Query's filter of the queries to ask again (`exact`, `type`…). */
export type ActionInvalidates = QueryKey | InvalidateQueryFilters

/** What `useAction` takes: TanStack Query's `useMutation` options, and how it says its outcome. */
export type UseActionOptions<TData = unknown, TError = DefaultError, TVariables = void, TOnMutateResult = unknown> = UseMutationOptions<
  TData,
  TError,
  TVariables,
  TOnMutateResult
> &
  ActionOptions<TData, TVariables>

type Succeeded<TData, TError, TVariables, TOnMutateResult> = Parameters<NonNullable<UseMutationOptions<TData, TError, TVariables, TOnMutateResult>['onSuccess']>>
type Failed<TData, TError, TVariables, TOnMutateResult> = Parameters<NonNullable<UseMutationOptions<TData, TError, TVariables, TOnMutateResult>['onError']>>

/**
 * An action of a page: TanStack Query's `useMutation`, given the same options and giving the same result, that says
 * how it went. Once it succeeded, the page's own `onSuccess` runs first (its answer written into the cache, its dialog
 * closed), then the queries it changed are asked again (`invalidates`), and once they came a toast says it is done
 * (`success`): it is pending until then. Its failure is said in a toast, or left to the page to draw
 * (`failure="inline"`): never silent; the page's own `onError` runs after.
 */
export function useAction<TData = unknown, TError = DefaultError, TVariables = void, TOnMutateResult = unknown>(
  options: UseActionOptions<TData, TError, TVariables, TOnMutateResult>,
): UseMutationResult<TData, TError, TVariables, TOnMutateResult> {
  const { success, invalidates, failure = 'toast', failureTitle, onSuccess, onError, ...mutation } = options
  const client = useQueryClient()
  const toast = useContext(ToastContext)
  const describe = useDescribeError()
  const words = useMessages().toast
  if (!toast && (success !== undefined || failure === 'toast')) devWarn('action-without-toasts')

  return useMutation<TData, TError, TVariables, TOnMutateResult>({
    ...mutation,
    onSuccess: async (...args: Succeeded<TData, TError, TVariables, TOnMutateResult>) => {
      const [data, variables] = args
      // The page's own first: what it writes of the answer is there before the queries are asked again.
      const own: unknown = await onSuccess?.(...args)
      const changed = typeof invalidates === 'function' ? invalidates(data, variables) : invalidates
      // Awaited: the action is done once the page shows what it made.
      if (changed?.length) {
        await Promise.all(changed.map((each) => client.invalidateQueries(Array.isArray(each) ? { queryKey: each as QueryKey } : (each as InvalidateQueryFilters))))
      }
      const said = typeof success === 'function' ? success(data, variables) : success
      if (said) toast?.({ tone: 'success', ...said })
      return own
    },
    onError: (...args: Failed<TData, TError, TVariables, TOnMutateResult>) => {
      if (failure === 'toast') toast?.({ tone: 'danger', title: failureTitle ?? words.actionFailed, description: describe(args[0]) })
      return onError?.(...args)
    },
  })
}
