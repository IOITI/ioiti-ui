import { createContext } from 'react';
export function createPendingAddress() {
    let held = null;
    return {
        read: () => held,
        write: (pending) => {
            held = pending;
        },
    };
}
/** Held by RouterRoot for every hook of the address under it, so that changes made by two of them both land. */
export const PendingAddressContext = createContext(null);
