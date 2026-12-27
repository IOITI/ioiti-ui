// A stretch of a chart chosen by hand: dragged across it, or extended by the keys. The band is written straight on the
// page as it is dragged: the chart, and its table, are not drawn again for each pixel. Internal.
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ChartGroupContext } from '../lib/chart-group.js';
import { useControllableState } from '../lib/controllable.js';
import { createHeld } from '../lib/held-span.js';
import { leaveWords } from '../lib/leave-words.js';
import { isMotionReduced } from '../lib/motion.js';
import { timing } from '../lib/motion-timing.js';
import { motionTransitions } from '../lib/motion-tokens.js';
/** How far a pointer goes, in pixels, for a press to be a drag. */
const DRAGGED = 4;
/** How long a finger holds still before it chooses rather than reads, in milliseconds; and how still, in pixels. */
const HOLD = 350;
const STILL = 8;
const GOES = timing(motionTransitions.easeExit);
/** The stretch a chart shows; and how it is changed, where it can be chosen. */
export function useChartSpan({ span: given, defaultSpan, onSpanChange, overview = false }) {
    const group = useContext(ChartGroupContext);
    const [own, setOwn] = useControllableState(given, defaultSpan ?? null, onSpanChange);
    const [held] = useState(createHeld);
    const mine = given !== undefined || defaultSpan !== undefined || onSpanChange !== undefined;
    if (!mine && group && group.span !== undefined)
        return { chosen: group.span, setSpan: group.setSpan, held: group.held };
    return mine || overview ? { chosen: own, setSpan: setOwn, held } : { chosen: null, setSpan: null, held: null };
}
export function useSpanBand() {
    const ref = useRef(null);
    const show = useCallback((ends) => {
        const band = ref.current;
        if (!band)
            return;
        if (ends) {
            const [from, to] = ends[0] < ends[1] ? ends : [ends[1], ends[0]];
            band.setAttribute('x', String(from));
            band.setAttribute('width', String(to - from));
            band.removeAttribute('visibility');
            return;
        }
        if (band.getAttribute('visibility') === 'hidden')
            return;
        band.setAttribute('visibility', 'hidden');
        if (typeof band.animate === 'function' && !isMotionReduced())
            band.animate([{ visibility: 'visible', opacity: 1 }, { visibility: 'visible', opacity: 0 }], GOES);
    }, []);
    return { ref, show };
}
/**
 * The pointer's events of a plot where a stretch can be dragged. `handled` says that a drag is under way: the moment under
 * the pointer is still read. A finger reads as it moves, and chooses once it has held still.
 */
export function useSpanDrag({ band, plot, choose }) {
    const drag = useRef(null);
    const { show } = band;
    const end = useCallback(() => {
        window.clearTimeout(drag.current?.hold);
        drag.current = null;
        show(null);
    }, [show]);
    // Escape gives the drag up; a finger that chooses does not scroll the page. Both on the page: the chart may not have the focus.
    useEffect(() => {
        if (!choose)
            return;
        const onKey = (event) => {
            if (event.key !== 'Escape' || !drag.current?.choosing)
                return;
            event.preventDefault();
            event.stopPropagation();
            end();
        };
        const onTouch = (event) => {
            if (drag.current?.choosing && event.cancelable)
                event.preventDefault();
        };
        document.addEventListener('keydown', onKey, true);
        document.addEventListener('touchmove', onTouch, { passive: false });
        return () => {
            document.removeEventListener('keydown', onKey, true);
            document.removeEventListener('touchmove', onTouch);
            end();
        };
    }, [choose === null, end]); // oxlint-disable-line react-hooks/exhaustive-deps -- whether it can be chosen, not by what
    const placeOf = (event) => {
        const box = event.currentTarget.getBoundingClientRect();
        const share = (event.clientX - box.left) / Math.max(1, box.width);
        return plot[0] + Math.min(1, Math.max(0, share)) * (plot[1] - plot[0]);
    };
    return {
        down: (event) => {
            if (!choose || event.button !== 0 || !event.isPrimary)
                return;
            const from = placeOf(event);
            const target = event.currentTarget;
            const id = event.pointerId;
            leaveWords();
            drag.current = { id, from, x: event.clientX, choosing: false };
            if (event.pointerType === 'touch') {
                drag.current.hold = window.setTimeout(() => {
                    if (drag.current?.id !== id)
                        return;
                    drag.current.choosing = true;
                    show([from - 1, from + 1]);
                }, HOLD);
            }
            else
                target.setPointerCapture?.(id);
        },
        move: (event) => {
            const now = drag.current;
            if (!now || now.id !== event.pointerId)
                return;
            const far = Math.abs(event.clientX - now.x);
            if (!now.choosing) {
                if (event.pointerType === 'touch') {
                    // It went on its way before it held: it reads.
                    if (far > STILL)
                        end();
                    return;
                }
                if (far <= DRAGGED)
                    return;
                now.choosing = true;
            }
            show([now.from, placeOf(event)]);
        },
        up: (event) => {
            const now = drag.current;
            if (!now || now.id !== event.pointerId)
                return;
            const to = placeOf(event);
            end();
            if (now.choosing && Math.abs(to - now.from) > DRAGGED)
                choose?.(now.from, to);
        },
        cancel: end,
    };
}
