import { useState } from 'react';
/** Which way one goes to *of* from the one shown before it, in *order*: neither at first, nor from or to one it does not hold. */
export function useWay(of, order) {
    const [last, setLast] = useState({ of, way: 0 });
    if (Object.is(last.of, of))
        return last.way;
    const from = order.indexOf(last.of);
    const to = order.indexOf(of);
    const way = from === -1 || to === -1 ? 0 : to > from ? 1 : -1;
    setLast({ of, way });
    return way;
}
