// The stretch of a chart that is held, by hand or by the keys, in the strip under it (components/chart-overview.tsx), for
// every chart that shows it. It is written at each frame, where each chart draws itself as the hand has it (glide.ts), and
// nothing is rendered; the axes, which are React's, are told a few times a second where it goes.
import { frame } from 'framer-motion';
import { useLayoutEffect, useMemo, useSyncExternalStore } from 'react';
import { shownOver } from './chart-frame.js';
import { play } from './glide.js';
import { createSource } from './source.js';
/** How often each chart that renders is told, in milliseconds. */
const SLOWLY = 200;
/** For how long it stands where it was let go of, in milliseconds: longer than its way there. */
const STANDS = 400;
export function createHeld() {
    const held = createSource(null);
    const turns = [];
    let round;
    let turn = 0;
    const tell = () => {
        for (const each of [...turns])
            each();
    };
    const takeTurn = () => {
        turns[turn++ % turns.length]?.();
        round = setTimeout(takeTurn, SLOWLY / Math.max(1, turns.length));
    };
    held.subscribe(() => {
        if (held.read() !== null)
            round ??= setTimeout(takeTurn, SLOWLY / Math.max(1, turns.length));
        else {
            clearTimeout(round);
            round = undefined;
            tell();
        }
    });
    /** How far from where it goes it was seen as it was sent there; and what is left of that way, from 1 to 0. */
    let far = { from: 0, to: 0 };
    let left = 0;
    let stop = null;
    let ends;
    /** Where the hand has it since the last frame. */
    let next = null;
    const put = (to) => held.set({ at: left === 0 ? to : { from: to.from + far.from * left, to: to.to + far.to * left }, to });
    const flush = () => {
        if (next)
            put(next);
        next = null;
    };
    const halt = () => {
        clearTimeout(ends);
        stop?.();
        stop = next = null;
        left = 0;
    };
    const send = (to, from, way) => {
        halt();
        far = { from: from.from - to.from, to: from.to - to.to };
        if (!way || (far.from === 0 && far.to === 0))
            return put(to);
        const goes = (share) => {
            left = share;
            put(held.read()?.to ?? to);
        };
        left = 1;
        put(to);
        stop = play((progress) => goes(1 - progress), () => goes(0), way);
    };
    const drop = () => {
        halt();
        held.set(null);
    };
    return {
        read: held.read,
        subscribe: held.subscribe,
        turn: () => {
            const told = createSource(null);
            const hear = () => told.set(held.read()?.to ?? null);
            return {
                read: told.read,
                subscribe: (heard) => {
                    hear();
                    turns.push(hear);
                    const stop = told.subscribe(heard);
                    return () => {
                        stop();
                        turns.splice(turns.indexOf(hear), 1);
                    };
                },
            };
        },
        tell,
        move: (to) => {
            clearTimeout(ends);
            next = to;
            frame.update(flush);
        },
        send,
        letGo: (to, from, way) => {
            send(to, from, way);
            tell();
            ends = setTimeout(drop, STANDS);
        },
        drop,
    };
}
const NEVER = () => () => { };
const NONE = () => null;
/** Where the stretch held goes, told a few times a second: `null` while none is. */
export function useHeldTo(held) {
    const turn = useMemo(() => held?.turn(), [held]);
    return useSyncExternalStore(turn?.subscribe ?? NEVER, turn?.read ?? NONE, NONE);
}
/** Has a chart drawn as the hand has it, for as long as the stretch it shows is held. */
export function useHeldChart(held, { hold }) {
    useLayoutEffect(() => {
        if (!held)
            return;
        const draw = () => {
            const at = held.read()?.at;
            hold(at ? (drawing) => shownOver(drawing, at.from, at.to) : null);
        };
        draw();
        return held.subscribe(draw);
    }, [held, hold]);
}
