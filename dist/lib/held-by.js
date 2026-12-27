/** From the top of the first thing laid out in *frame* to the foot of the last one, in pixels. */
export function heldBy(frame) {
    let [top, foot] = [Infinity, -Infinity];
    const read = (nodes) => {
        for (const node of nodes) {
            let laid;
            if (node instanceof Element) {
                const { display, position } = getComputedStyle(node);
                if (display === 'contents')
                    read(node.childNodes);
                if (display === 'contents' || display === 'none' || position === 'absolute' || position === 'fixed')
                    continue;
                laid = node;
            }
            else {
                laid = document.createRange();
                laid.selectNodeContents(node);
            }
            const place = laid.getBoundingClientRect();
            // Words on no line (the spaces between two blocks) are nowhere.
            if (place.width === 0 && place.height === 0)
                continue;
            top = Math.min(top, place.top);
            foot = Math.max(foot, place.bottom);
        }
    };
    read(frame.childNodes);
    return Math.max(0, foot - top);
}
