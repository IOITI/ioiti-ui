// What is drawn glides to what it becomes. React draws what is new at once, as it always did; the elements told by `drawn`
// are then put back where they were, and moved from there until they stand where React left them. So nothing is rendered
// at each frame (a chart, and the table a screen reader reads beside it), and a drawing at rest is React's alone.
import { cancelFrame, cubicBezier, frame } from 'framer-motion';
import { useEffect, useLayoutEffect, useState } from 'react';
import { motionTransitions } from './motion-tokens.js';
/** Plays the steps of a glide on the page's frames, its first at the first of them, however late that one is. */
export function play(step, end, transition = motionTransitions.easeSoft) {
    const { duration, ease } = transition;
    const eased = cubicBezier(...ease);
    let start = null;
    const next = ({ timestamp }) => {
        start ??= timestamp;
        const progress = (timestamp - start) / (duration * 1000);
        if (progress < 1)
            return step(eased(progress));
        cancelFrame(next);
        end();
    };
    frame.render(next, true);
    return () => cancelFrame(next);
}
/** The names the page has for what React names otherwise. */
const NAMES = { clipPath: 'clip-path' };
/** Writes what of an element's attributes is not as it was written *before*: the browser works again for each, even one the same. */
function write(element, attributes, before) {
    for (const name in attributes) {
        const value = attributes[name];
        if (before && before[name] === value)
            continue;
        if (typeof value === 'object') {
            for (const [property, of] of Object.entries(value))
                element.style.setProperty(property, String(of));
        }
        else if (value === undefined)
            element.removeAttribute(NAMES[name] ?? name);
        else
            element.setAttribute(NAMES[name] ?? name, String(value));
    }
}
/** What one chart draws: its elements by their names, how each is drawn, and the glide under way. */
function createGlide(at) {
    const elements = new Map();
    const refs = new Map();
    /** How each element is drawn, as React last drew it; and as the render under way says, which may never be shown. */
    let drawers = new Map();
    let given = new Map();
    let goal = at;
    /** What is drawn on the way; `null` at rest, where React's drawing stands. */
    let shown = null;
    /** What each element was last given on the way: nothing is known of it once React has drawn. */
    const written = new Map();
    let stop = null;
    /** Taken off the page on its way (an <Activity> hid it), its elements left where they were. */
    let left = false;
    /** Held: all that is drawn is as the hand has it. */
    let hand = null;
    /** How it goes from a drawing to another, as React last said. */
    let options = null;
    const inHand = (drawing) => (hand ? hand(drawing) : drawing);
    const drawEach = (drawing, ids) => {
        for (const id of ids) {
            const [element, attributes] = [elements.get(id), drawers.get(id)?.(drawing)];
            if (!element || !attributes)
                continue;
            write(element, attributes, written.get(id));
            written.set(id, attributes);
        }
    };
    const draw = (drawing) => drawEach(inHand(drawing), elements.keys());
    const halt = () => {
        stop?.();
        stop = null;
        shown = null;
    };
    /** Goes to what React has drawn, from what is seen; *moved*, and what is on the page is not as React left it. */
    const go = (from, next, moved) => {
        halt();
        const step = !options || options.still || from === null || document.hidden ? null : options.between(from, next);
        // Drawn by React already, but for what a glide or the hand left on its way.
        if (!step)
            return moved ? draw(next) : undefined;
        const show = (progress) => {
            shown = step(progress);
            draw(shown);
        };
        show(0);
        stop = play(show, () => {
            halt();
            if (goal !== null)
                draw(goal);
        });
    };
    /** An element's ref, the same one as long as it is there: framer-motion's elements hear of no other. */
    const refOf = (id) => {
        const known = refs.get(id);
        if (known)
            return known;
        const ref = (element) => {
            if (!element)
                return;
            elements.set(id, element);
            return () => {
                if (elements.get(id) === element)
                    elements.delete(id);
            };
        };
        refs.set(id, ref);
        return ref;
    };
    return {
        /** A render begins: what it draws, as the hand has it. */
        begin: (drawing) => {
            given = new Map();
            return drawing === null ? null : inHand(drawing);
        },
        drawn: (id, of) => {
            given.set(id, of);
            return refOf(id);
        },
        /** What React has just drawn: glided to where it differs from what was drawn. */
        to: (next, said) => {
            options = said;
            const { same, still = false } = said;
            // What is no longer drawn and fades goes on moving with the rest.
            for (const [id, of] of drawers)
                if (!given.has(id) && elements.has(id))
                    given.set(id, of);
            drawers = given;
            written.clear();
            for (const id of refs.keys())
                if (!drawers.has(id))
                    refs.delete(id);
            const before = goal;
            goal = next;
            if (next === null)
                return halt();
            const moved = shown !== null || left || hand !== null;
            left = false;
            if (before !== null && (before === next || same(before, next)) && !(shown && still)) {
                // Drawn again on its way (a point is read): React may have put what it added where it will be.
                return moved ? draw(shown ?? next) : undefined;
            }
            go(shown ?? before, next, moved);
        },
        /** Draws again, where they stand now, the elements of these names: those that show more than the drawing. */
        redraw: (names) => {
            const drawing = shown ?? goal;
            if (drawing !== null)
                drawEach(inHand(drawing), names);
        },
        hold: (next) => {
            const drawing = shown ?? goal;
            const seen = drawing === null ? null : inHand(drawing);
            const held = hand !== null;
            hand = next;
            if (drawing === null || (!next && !held))
                return;
            // On its way to something else, it is drawn at its next step.
            if (next)
                return stop ? undefined : draw(drawing);
            if (goal === null || seen === null)
                return;
            // Let go of, it goes on from where it was held, unless it is there.
            if (!options?.same(seen, goal))
                return go(seen, goal, true);
            halt();
            draw(goal);
        },
        leave: () => {
            left ||= shown !== null || hand !== null;
            hand = null;
            halt();
        },
    };
}
/**
 * Draws what glides: `drawn(name, of)` gives an element its attributes, `of` the drawing it is given, under a name of its
 * own in the drawing. `<line {...drawn('zero', (drawing) => ({ y1: y(drawing, 0), y2: y(drawing, 0) }))} />`. Interrupted
 * by newer data, it goes on from where it is. `null` while there is nothing to draw.
 */
export function useGlide(drawing, options) {
    const [glide] = useState(() => createGlide(drawing));
    const seen = glide.begin(drawing);
    useLayoutEffect(() => glide.to(drawing, options));
    useEffect(() => () => glide.leave(), [glide]);
    function drawn(name, of) {
        return { ...of(seen), ref: glide.drawn(name, of) };
    }
    return Object.assign(drawn, { redraw: glide.redraw, hold: glide.hold });
}
