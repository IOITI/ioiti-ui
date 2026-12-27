// A value told as it changes, outside of React: what follows it is drawn by hand at each change, and nothing is rendered.
// What renders is told less often (`slowed`).
export function createSource(first) {
    let now = first;
    const heard = new Set();
    return {
        read: () => now,
        subscribe: (told) => {
            heard.add(told);
            return () => {
                heard.delete(told);
            };
        },
        set: (value) => {
            if (Object.is(now, value))
                return;
            now = value;
            for (const told of heard)
                told();
        },
    };
}
/** *source* told at most once every *wait* ms: as it begins and as it ends (`null`) at once, any other once that has passed. */
export function slowed(source, wait) {
    const heard = new Set();
    let shown = source.read();
    let last = Number.NEGATIVE_INFINITY;
    let timer;
    let stop = () => { };
    const tell = () => {
        clearTimeout(timer);
        timer = undefined;
        last = performance.now();
        const next = source.read();
        if (Object.is(next, shown))
            return;
        shown = next;
        for (const told of heard)
            told();
    };
    const changed = () => {
        const passed = performance.now() - last;
        if (source.read() === null || shown === null || passed >= wait)
            tell();
        else
            timer ??= setTimeout(tell, wait - passed);
    };
    return {
        read: () => {
            if (heard.size === 0)
                shown = source.read();
            return shown;
        },
        subscribe: (told) => {
            if (heard.size === 0)
                stop = source.subscribe(changed);
            heard.add(told);
            return () => {
                heard.delete(told);
                if (heard.size > 0)
                    return;
                stop();
                clearTimeout(timer);
                timer = undefined;
            };
        },
    };
}
