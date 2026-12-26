// What is written as it is read (an answer that streams, the steps of a job) followed to its foot: the view stays there as
// it grows, until the reader scrolls up, and goes back when asked.
import { animate } from 'framer-motion';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { isMotionReduced } from './motion.js';
import { motionTransitions } from './motion-tokens.js';
/** Within this of its foot, in pixels, the view is at it: a line or two. */
export const AT_FOOT = 48;
/** The most that is glided over, in heights of the view: from further away, the view is first put this near. */
const NEAR = 1.5;
const footOf = (frame) => Math.max(0, frame.scrollHeight - frame.clientHeight);
/** Whether *frame* shows the end of what it holds, or nearly. */
export const isAtFoot = (frame) => footOf(frame) - frame.scrollTop <= AT_FOOT;
/** What *element* scrolls in: the nearest frame around it made to scroll, or the window's own. */
export function scrollerOf(element) {
    for (let frame = element.parentElement; frame && frame !== document.body; frame = frame.parentElement) {
        if (/auto|scroll/.test(getComputedStyle(frame).overflowY))
            return frame;
    }
    return document.scrollingElement ?? document.documentElement;
}
/**
 * Glides *frame* to its foot, wherever that is by then, and gives what stops it; *ended* is told whether it came there. At
 * once where motion is reduced. The reader's own scroll up on the way is theirs: it stops where they are.
 */
export function glideToFoot(frame, ended) {
    const from = Math.max(frame.scrollTop, footOf(frame) - frame.clientHeight * NEAR);
    if (isMotionReduced() || footOf(frame) - from < 1) {
        frame.scrollTop = footOf(frame);
        ended?.(true);
        return () => { };
    }
    let put = from;
    frame.scrollTop = from;
    const way = animate(0, 1, {
        ...motionTransitions.easeSoft,
        onUpdate: (share) => {
            if (frame.scrollTop < put - 2) {
                way.stop();
                ended?.(false);
                return;
            }
            frame.scrollTop = from + (footOf(frame) - from) * share;
            put = frame.scrollTop;
        },
        onComplete: () => ended?.(true),
    });
    return () => way.stop();
}
/**
 * Follows what is written as it is read: the view stays at the foot of what scrolls as it grows, lets go as the reader
 * scrolls up, and is taken up again once they are back there, or by `toEnd`. `FollowEnd` draws the button too.
 */
export function useFollowEnd({ of, live = true } = {}) {
    const [content, setContent] = useState(null);
    const [away, setAway] = useState(false);
    const atFoot = useRef(true);
    const glide = useRef(null);
    const stop = useCallback(() => {
        glide.current?.();
        glide.current = null;
    }, []);
    // Another one: at its foot, wherever the view was in the one before.
    useLayoutEffect(() => {
        atFoot.current = true;
        setAway(false);
    }, [of]);
    useEffect(() => {
        if (!content || !live)
            return;
        const frame = scrollerOf(content);
        // What the window scrolls tells the document, not its element.
        const heard = frame === document.scrollingElement ? document : frame;
        let top = frame.scrollTop;
        const onScroll = () => {
            const up = frame.scrollTop < top - 1;
            top = frame.scrollTop;
            // On its way there, the view passes by places short of the foot: the reader's only if it goes back up.
            if (glide.current && !up)
                return;
            if (up)
                stop();
            atFoot.current = isAtFoot(frame);
            setAway(!atFoot.current);
        };
        heard.addEventListener('scroll', onScroll, { passive: true });
        // At once: a glide would lag behind what streams. Told of its size as it starts to look, which opens it at its foot.
        const watched = typeof ResizeObserver === 'undefined'
            ? null
            : new ResizeObserver(() => {
                if (atFoot.current && !glide.current)
                    frame.scrollTop = footOf(frame);
            });
        watched?.observe(content);
        if (frame !== document.scrollingElement)
            watched?.observe(frame);
        return () => {
            heard.removeEventListener('scroll', onScroll);
            watched?.disconnect();
            stop();
        };
    }, [content, live, of, stop]);
    // Ended, what it ended with is drawn as it stops being followed: once more.
    const wasLive = useRef(live);
    useLayoutEffect(() => {
        if (wasLive.current && !live && content && atFoot.current) {
            const frame = scrollerOf(content);
            frame.scrollTop = footOf(frame);
        }
        wasLive.current = live;
    }, [live, content]);
    const toEnd = useCallback(() => {
        if (!content)
            return;
        stop();
        atFoot.current = true;
        setAway(false);
        let over = false;
        const way = glideToFoot(scrollerOf(content), (there) => {
            over = true;
            glide.current = null;
            atFoot.current = there;
            setAway(!there);
        });
        if (!over)
            glide.current = way;
    }, [content, stop]);
    return { ref: setContent, away: away && live, toEnd };
}
