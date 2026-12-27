import { useLayoutEffect, useRef } from 'react';
import { endGlide, GLIDING_ATTRIBUTE, glideSize, sizeOf } from './gliding-size.js';
/** What is written in a box, however deep: an element that comes or goes, a text. */
const WRITTEN = { childList: true, characterData: true, subtree: true };
/**
 * Whether what is watched moves by itself: something in *held* that unfolds or glides says so (`data-gliding`), and a second
 * change in the next frame is no other change, it is a motion. The box follows it.
 */
function inMotion(held) {
    let frame = 0;
    return {
        on: () => frame !== 0 || held.querySelector(`[${GLIDING_ATTRIBUTE}]`) !== null,
        tell: () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                frame = requestAnimationFrame(() => {
                    frame = 0;
                });
            });
        },
        end: () => cancelAnimationFrame(frame),
    };
}
/**
 * *box* glides to the height of *held*, the element that gives it its own, each time what it holds changes: another view, a
 * part that comes or goes. It does not lag behind what moves by itself: a part that unfolds in it, a window being resized,
 * are followed as they go. Nothing is drawn again for it. The box cuts what it holds meanwhile (`data-gliding:overflow-…`).
 */
export function useGlidingHeight(box, held, { of, on = true, foot } = {}) {
    /** The height it had before what changes now: read after each change, since by the next one it is too late. */
    const last = useRef(null);
    useLayoutEffect(() => {
        const frame = box.current;
        const content = held.current;
        if (!on || !frame || !content) {
            last.current = null;
            return;
        }
        const change = (glides) => {
            const from = frame.hasAttribute(GLIDING_ATTRIBUTE) ? sizeOf(frame, 'height') : last.current;
            endGlide(frame);
            last.current = sizeOf(frame, 'height');
            if (glides && from !== null)
                glideSize(frame, 'height', from, { foot: foot?.current });
        };
        change(true);
        if (typeof ResizeObserver === 'undefined')
            return;
        let height = sizeOf(content, 'height');
        let width = null;
        const motion = inMotion(content);
        // As the page changes, before the browser lays it out: told by its new size alone, the box would go back to the size it
        // had while the browser says sizes, which it reports as an error where the layer around it is watched too (`anchor.ts`).
        const written = new MutationObserver(() => {
            const now = sizeOf(content, 'height');
            if (Object.is(now, height))
                return;
            height = now;
            change(!motion.on());
            motion.tell();
        });
        written.observe(content, WRITTEN);
        // What changes size with nothing written: a window resized, a picture that arrives, a part that unfolds.
        const observer = new ResizeObserver(([entry]) => {
            const [now, high] = [entry.contentRect.width, sizeOf(content, 'height')];
            // Told once as it starts to watch: of what is there already.
            if (width !== null && !(now === width && Object.is(high, height))) {
                change(!motion.on() && now === width);
                motion.tell();
            }
            width = now;
            height = high;
        });
        observer.observe(content);
        return () => {
            written.disconnect();
            observer.disconnect();
            motion.end();
        };
    }, [box, held, foot, of, on]);
}
/**
 * *layer* glides to its height as what is put in it changes: a layer whose content is the application's own (a popover),
 * where an element around it, for `useGlidingHeight` to read, would change how it is laid out. The same otherwise.
 */
export function useGlidingContents(layer, on) {
    useLayoutEffect(() => {
        const box = layer.current;
        if (!on || !box || typeof ResizeObserver === 'undefined' || typeof MutationObserver === 'undefined')
            return;
        let last = sizeOf(box, 'height');
        const motion = inMotion(box);
        const change = () => {
            const from = box.hasAttribute(GLIDING_ATTRIBUTE) ? sizeOf(box, 'height') : last;
            endGlide(box);
            last = sizeOf(box, 'height');
            if (!motion.on())
                glideSize(box, 'height', from);
            motion.tell();
        };
        /** What is in it, each by its size as it was last read. */
        const sizes = new Map();
        const read = (child) => {
            const { width, height } = getComputedStyle(child);
            return `${width} ${height}`;
        };
        /** Whether one of them has another size than the one it was read at. */
        const resized = () => {
            let changed = false;
            for (const [child, size] of sizes) {
                const now = read(child);
                if (now !== size)
                    changed = true;
                sizes.set(child, now);
            }
            return changed;
        };
        const observer = new ResizeObserver(() => {
            if (resized())
                change();
        });
        /** Watches what is in it now; true where one came or went. */
        const watch = () => {
            let changed = false;
            for (const [child] of sizes) {
                if (child.parentElement === box)
                    continue;
                observer.unobserve(child);
                sizes.delete(child);
                changed = true;
            }
            for (const child of box.children) {
                if (sizes.has(child))
                    continue;
                observer.observe(child);
                sizes.set(child, read(child));
                changed = true;
            }
            return changed;
        };
        watch();
        // As the page changes, before the browser lays it out, as above.
        const written = new MutationObserver(() => {
            const [replaced, other] = [watch(), resized()];
            if (replaced || other)
                change();
        });
        written.observe(box, WRITTEN);
        return () => {
            observer.disconnect();
            written.disconnect();
            motion.end();
            endGlide(box);
        };
    }, [layer, on]);
}
