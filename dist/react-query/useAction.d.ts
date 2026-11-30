import type { DefaultError, QueryKey, UseMutationOptions, UseMutationResult } from '@tanstack/react-query';
import type { ToastMessage } from '../components/toast-context.js';
/** What an action says of how it went, beside what TanStack Query's `useMutation` takes. */
export interface ActionOptions<TData, TVariables> {
    /** A toast once it is done ("Saved"): in the success tone unless it says another; or one made of its answer. */
    success?: ToastMessage | ((data: TData, variables: TVariables) => ToastMessage | null | undefined);
    /**
     * The queries it changed, asked again before it is done: the button that started it stays pending until the page
     * shows what it made. Their keys, or a function of its answer.
     */
    invalidates?: readonly QueryKey[] | ((data: TData, variables: TVariables) => readonly QueryKey[]);
    /**
     * Where its failure is said: in a toast (`toast`, the default), its error as the application says it
     * (IoitiProvider's `describeError`); or by the page (`inline`), which draws its `error` (ErrorText, ConfirmAction).
     */
    failure?: 'toast' | 'inline';
    /** The title of the toast its failure is said in ("Not saved"): "Not done" in the provider's language by default. */
    failureTitle?: string;
}
/** What `useAction` takes: TanStack Query's `useMutation` options, and how it says its outcome. */
export type UseActionOptions<TData = unknown, TError = DefaultError, TVariables = void, TOnMutateResult = unknown> = UseMutationOptions<TData, TError, TVariables, TOnMutateResult> & ActionOptions<TData, TVariables>;
/**
 * An action of a page: TanStack Query's `useMutation`, given the same options and giving the same result, that says
 * how it went. Once it is done, the queries it changed are asked again (`invalidates`) and a toast says so
 * (`success`); its failure is said in a toast, or left to the page to draw (`failure="inline"`): never silent. The
 * page's own `onSuccess` and `onError` are called after.
 */
export declare function useAction<TData = unknown, TError = DefaultError, TVariables = void, TOnMutateResult = unknown>(options: UseActionOptions<TData, TError, TVariables, TOnMutateResult>): UseMutationResult<TData, TError, TVariables, TOnMutateResult>;
