import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Check, CircleQuestionMark, Minus, TriangleAlert, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotionConfig } from 'framer-motion';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useGlide } from '../lib/glide.js';
import { markOnceSeen } from '../lib/mark.js';
import { timing } from '../lib/motion-timing.js';
import { motionTransitions } from '../lib/motion-tokens.js';
import { PRESSABLE, SECTION } from '../lib/recipes.js';
import { lineIn, linkKey, sameBoxes, sameTopology, topologyGlide, topologyRows } from '../lib/topology.js';
import { cn } from '../lib/utils.js';
import { CrossFade } from './CrossFade.js';
import { useMessages } from './locale-context.js';
import { Room } from './Room.js';
import { StatusBadge } from './status.js';
// The tones keep their colours, in every accent.
const LINE = {
    ok: 'text-positive',
    warning: 'text-warning',
    down: 'text-negative',
    unknown: 'text-muted-foreground',
    disabled: 'text-muted-foreground',
};
// A line that carries nothing is broken too, whoever cannot tell its colour.
const DASH = { ok: undefined, warning: undefined, down: '3 6', unknown: '3 6', disabled: '3 6' };
const ICON = {
    ok: Check,
    warning: TriangleAlert,
    down: X,
    unknown: CircleQuestionMark,
    disabled: Minus,
};
// Under this width, in pixels, the cards stand one under the other and the links are a list.
const ROOM = 560;
const FADES = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, transition: motionTransitions.easeExit }, transition: motionTransitions.easeSoft };
/** Before the map is measured. */
const UNDRAWN = { width: 0, height: 0, boxes: new Map(), links: new Map() };
/** How far a glide draws a card from its place, as it wrote it on it. */
function awayOf(item) {
    const [x = 0, y = 0] = (item?.style.translate ?? '').split(' ').map(Number.parseFloat);
    return [x || 0, y || 0];
}
const ends = (line) => (line ? { x1: line.x1, y1: line.y1, x2: line.x2, y2: line.y2 } : {});
const head = (line) => line ? { transform: `translate(${line.x2} ${line.y2}) rotate(${(Math.atan2(line.y2 - line.y1, line.x2 - line.x1) * 180) / Math.PI})` } : {};
/**
 * What runs, and how each part reaches the others: servers and the copies between them, sites, what they all go
 * through. Each node is a card with its state in a word; each link a line in its tone, with what it says of itself.
 * Where there is no room the cards stand one under the other, and the links are a list under them, which a screen reader
 * reads everywhere.
 *
 * It lives: a card that changes place glides there with its links, one that comes fades in as its link is drawn to it, one
 * that goes fades with its own; a state that changes marks its card for a moment.
 */
export function TopologyMap({ nodes, links, label, value, onChange, className }) {
    const words = useMessages().layout;
    const map = useRef(null);
    const cards = useRef(new Map());
    const [drawn, setDrawn] = useState(null);
    const rows = topologyRows(nodes);
    const wide = drawn !== null && drawn.width >= ROOM;
    // Where the cards stand is the stylesheet's to say: the lines follow it. Read after each drawing, a card's words may have
    // made it higher; at rest, whatever glide is under way.
    const places = nodes.map((node) => `${node.id}@${node.row ?? 0}`).join(' ');
    const measure = useRef(() => {
        const root = map.current;
        if (!root)
            return;
        const from = root.getBoundingClientRect();
        const boxes = new Map();
        for (const [id, card] of cards.current) {
            const box = card.getBoundingClientRect();
            const [x, y] = awayOf(card.closest('li'));
            boxes.set(id, { x: box.left - from.left - x, y: box.top - from.top - y, width: box.width, height: box.height });
        }
        setDrawn((was) => (was && was.width === from.width && was.height === from.height && sameBoxes(was.boxes, boxes) ? was : { width: from.width, height: from.height, boxes }));
    });
    useLayoutEffect(() => measure.current());
    useLayoutEffect(() => {
        const root = map.current;
        if (!root || typeof ResizeObserver === 'undefined')
            return;
        // Before the page is painted: the lines are never a frame behind their cards.
        const watched = new ResizeObserver(() => flushSync(() => measure.current()));
        watched.observe(root);
        for (const card of cards.current.values())
            watched.observe(card);
        return () => watched.disconnect();
    }, [places]);
    const nameOf = (id) => nodes.find((node) => node.id === id)?.name ?? id;
    const kept = links.filter((link) => nodes.some((node) => node.id === link.from) && nodes.some((node) => node.id === link.to));
    const drawing = drawn
        ? { ...drawn, links: new Map(kept.filter((link) => drawn.boxes.has(link.from) && drawn.boxes.has(link.to)).map((link) => [linkKey(link), link])) }
        : UNDRAWN;
    const lines = wide
        ? kept.flatMap((link) => {
            const line = lineIn(drawing, link);
            return line ? [{ link, line }] : [];
        })
        : [];
    // Narrow, its cards are a list's, which makes room by itself.
    const reduced = useReducedMotionConfig() ?? false;
    const glide = useGlide(drawing, { same: sameTopology, between: topologyGlide, still: reduced || !wide });
    // A card that goes is drawn where it was while it fades: a picture, out of the page's reach.
    const [last, setLast] = useState({ nodes, gone: [], count: 0 });
    if (last.nodes !== nodes) {
        const left = wide
            ? last.nodes.flatMap((node, index) => {
                const box = drawn.boxes.get(node.id);
                return box && !nodes.some((each) => each.id === node.id) ? [{ key: last.count + index, node, box }] : [];
            })
            : [];
        setLast({ nodes, gone: [...last.gone, ...left], count: last.count + last.nodes.length });
    }
    // What came, and whose state changed, since the last drawing of the map: nothing at its first.
    const states = useRef(null);
    useEffect(() => {
        const before = states.current;
        states.current = new Map(nodes.map((node) => [node.id, node.status]));
        if (!before)
            return;
        for (const node of nodes) {
            const card = cards.current.get(node.id);
            if (!card)
                continue;
            const was = before.get(node.id);
            if (was !== undefined && was !== node.status)
                markOnceSeen(card, 'landed');
        }
    }, [nodes]);
    const known = useRef(null);
    useLayoutEffect(() => {
        const before = known.current;
        known.current = new Set(nodes.map((node) => node.id));
        if (!before || !wide)
            return;
        for (const [id, card] of cards.current)
            if (!before.has(id) && typeof card.animate === 'function')
                card.animate([{ opacity: 0 }, { opacity: 1 }], timing(motionTransitions.easeSoft));
    }, [nodes, wide]);
    return (_jsxs("section", { "aria-label": label, className: cn('min-w-0', className), children: [_jsxs("div", { ref: map, className: "relative", children: [wide && (_jsx("svg", { "aria-hidden": true, className: "pointer-events-none absolute inset-0 size-full overflow-visible", children: _jsx(AnimatePresence, { initial: false, children: lines.map(({ link }) => (_jsxs(motion.g, { ...FADES, className: cn('transition-colors duration-300 ease-soft', LINE[link.status]), children: [_jsx("line", { ...glide(`line:${linkKey(link)}`, (at) => ends(lineIn(at, link))), stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeDasharray: DASH[link.status] }), link.directed && _jsx("path", { d: "M-9 -5L1 0L-9 5Z", fill: "currentColor", ...glide(`head:${linkKey(link)}`, (at) => head(lineIn(at, link))) })] }, linkKey(link)))) }) })), _jsx("div", { className: cn('relative flex flex-col', wide ? 'gap-20' : 'gap-3'), children: rows.map((row) => (_jsx(Room, { as: "ul", still: wide, className: cn('flex', wide ? 'justify-around gap-36' : 'flex-col gap-3'), children: row.map((node) => (_jsx("li", { ref: 
                                // Written on the way alone: at rest a card has nothing of it.
                                glide(`card:${node.id}`, (at) => {
                                    const [on, to] = [at.boxes.get(node.id), drawing.boxes.get(node.id)];
                                    return on && to && (on.x !== to.x || on.y !== to.y) ? { style: `translate: ${on.x - to.x}px ${on.y - to.y}px` } : { style: undefined };
                                }).ref, className: cn('min-w-0', wide && 'w-60'), children: _jsx(NodeCard, { node: node, chosen: value === node.id, onChange: onChange, place: (card) => {
                                        if (card)
                                            cards.current.set(node.id, card);
                                        else
                                            cards.current.delete(node.id);
                                    } }) }, node.id))) }, row[0].row ?? 0))) }), last.gone.map(({ key, node, box }) => (_jsx(motion.div, { "aria-hidden": true, inert: true, initial: { opacity: 1 }, animate: { opacity: 0 }, transition: motionTransitions.easeExit, onAnimationComplete: () => setLast((now) => ({ ...now, gone: now.gone.filter((each) => each.key !== key) })), className: "pointer-events-none absolute", style: { left: box.x, top: box.y, width: box.width }, children: _jsx(NodeCard, { node: node, chosen: false, place: () => { } }) }, key))), wide && (_jsx(AnimatePresence, { initial: false, children: lines.map(({ link, line }) => (_jsx("span", { "aria-hidden": true, ref: glide(`words:${linkKey(link)}`, (at) => {
                                const middle = lineIn({ ...at, coming: undefined }, link)?.middle;
                                return middle ? { style: `left: ${middle.x}px; top: ${middle.y}px` } : {};
                            }).ref, style: { left: line.middle.x, top: line.middle.y }, className: "absolute -translate-x-1/2 -translate-y-1/2", children: _jsxs(motion.span, { ...FADES, className: "flex w-max max-w-32 items-center gap-1.5 rounded-md border border-border bg-surface px-2 py-1 text-xs tabular-nums text-foreground", children: [_jsx(LinkIcon, { status: link.status }), _jsx("span", { className: "min-w-0", children: link.label ?? link.statusLabel })] }) }, linkKey(link)))) }))] }), kept.length > 0 && (_jsx(Room, { as: "ul", still: wide, "aria-label": words.topologyLinks, className: wide ? 'sr-only' : 'mt-4 divide-y divide-border/40 text-sm', children: kept.map((link) => (_jsxs("li", { className: "flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2", children: [_jsxs("span", { children: [words.topologyLink({ from: nameOf(link.from), to: nameOf(link.to) }), link.label && _jsxs("span", { className: "text-muted-foreground", children: [" \u00B7 ", link.label] })] }), _jsx(StatusBadge, { status: link.status, label: link.statusLabel })] }, linkKey(link)))) }))] }));
}
function LinkIcon({ status }) {
    const Icon = ICON[status];
    return (_jsx("span", { className: "relative size-3.5 shrink-0", children: _jsx(CrossFade, { of: status, children: _jsx(Icon, { className: cn('size-3.5', LINE[status]) }) }) }));
}
function NodeCard({ node, chosen, onChange, place, }) {
    const inside = (_jsxs(_Fragment, { children: [_jsxs("span", { className: "flex items-center justify-between gap-2", children: [_jsxs("span", { className: "flex min-w-0 items-center gap-2 font-medium [&>svg]:size-4 [&>svg]:shrink-0", children: [node.icon, _jsx("span", { className: "truncate", children: node.name })] }), _jsx(StatusBadge, { status: node.status, label: node.statusLabel })] }), node.details?.map((detail, index) => (_jsx("span", { className: "mt-1 block text-xs tabular-nums text-muted-foreground", children: detail }, index)))] }));
    const card = cn(SECTION, 'block w-full bg-surface p-3 text-left text-sm dark:bg-surface');
    if (!onChange) {
        return (_jsx("div", { ref: place, className: card, children: inside }));
    }
    return (_jsx("button", { ref: place, type: "button", "aria-pressed": chosen, onClick: () => onChange(node.id), className: cn(card, PRESSABLE, 'hover:bg-surface-hover', chosen && 'border-foreground accent:border-brand'), children: inside }));
}
