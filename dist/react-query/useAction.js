// An action of a page, as TanStack Query runs it (useMutation), that says how it went: a toast once it is done, the
// queries it changed asked again before it is, and its failure said, never silent.
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useContext } from 'react';
import { useDescribeError } from '../components/error-context.js';
import { useMessages } from '../components/locale-context.js';
import { ToastContext } from '../components/toast-context.js';
import { devWarn } from '../lib/dev.js';
/**
 * An action of a page: TanStack Query's `useMutation`, given the same options and giving the same result, that says
 * how it went. Once it succeeded, the page's own `onSuccess` runs first (its answer written into the cache, its dialog
 * closed), then the queries it changed are asked again (`invalidates`), and once they came a toast says it is done
 * (`success`): it is pending until then. Its failure is said in a toast, or left to the page to draw
 * (`failure="inline"`): never silent; the page's own `onError` runs after.
 */
export function useAction(options) {
    const { success, invalidates, failure = 'toast', failureTitle, onSuccess, onError, ...mutation } = options;
    const client = useQueryClient();
    const toast = useContext(ToastContext);
    const describe = useDescribeError();
    const words = useMessages().toast;
    if (!toast && (success !== undefined || failure === 'toast'))
        devWarn('action-without-toasts');
    return useMutation({
        ...mutation,
        onSuccess: async (...args) => {
            const [data, variables] = args;
            // The page's own first: what it writes of the answer is there before the queries are asked again.
            const own = await onSuccess?.(...args);
            const changed = typeof invalidates === 'function' ? invalidates(data, variables) : invalidates;
            // Awaited: the action is done once the page shows what it made.
            if (changed?.length) {
                await Promise.all(changed.map((each) => client.invalidateQueries(Array.isArray(each) ? { queryKey: each } : each)));
            }
            const said = typeof success === 'function' ? success(data, variables) : success;
            if (said)
                toast?.({ tone: 'success', ...said });
            return own;
        },
        onError: (...args) => {
            if (failure === 'toast')
                toast?.({ tone: 'danger', title: failureTitle ?? words.actionFailed, description: describe(args[0]) });
            return onError?.(...args);
        },
    });
}
