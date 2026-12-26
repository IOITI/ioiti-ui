import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Check, CircleQuestionMark, Minus, TriangleAlert, X } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import { PRESSABLE, SECTION } from '../lib/recipes.js';
import { topologyLine, topologyRows } from '../lib/topology.js';
import { cn } from '../lib/utils.js';
import { useMessages } from './locale-context.js';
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
/**
 * What runs, and how each part reaches the others: servers and the copies between them, sites, what they all go
 * through. Each node is a card with its state in a word; each link a line in its tone, with what it says of itself.
 * Where there is no room the cards stand one under the other, and the links are a list under them, which a screen reader
 * reads everywhere.
 */
export function TopologyMap({ nodes, links, label, value, onChange, className }) {
    const words = useMessages().layout;
    const map = useRef(null);
    const cards = useRef(new Map());
    const [drawn, setDrawn] = useState(null);
    const rows = topologyRows(nodes);
    const wide = drawn !== null && drawn.width >= ROOM;
    // Where the cards stand is the stylesheet's to say: the lines follow it.
    const places = nodes.map((node) => `${node.id}@${node.row ?? 0}`).join(' ');
    useLayoutEffect(() => {
        const root = map.current;
        if (!root)
            return;
        const measure = () => {
            const from = root.getBoundingClientRect();
            const boxes = new Map();
            for (const [id, card] of cards.current) {
                const box = card.getBoundingClientRect();
                boxes.set(id, { x: box.left - from.left, y: box.top - from.top, width: box.width, height: box.height });
            }
            setDrawn({ width: from.width, height: from.height, boxes });
        };
        measure();
        if (typeof ResizeObserver === 'undefined')
            return;
        const watched = new ResizeObserver(measure);
        watched.observe(root);
        for (const card of cards.current.values())
            watched.observe(card);
        return () => watched.disconnect();
    }, [places, wide]);
    const nameOf = (id) => nodes.find((node) => node.id === id)?.name ?? id;
    const kept = links.filter((link) => nodes.some((node) => node.id === link.from) && nodes.some((node) => node.id === link.to));
    const lines = wide
        ? kept.flatMap((link) => {
            const from = drawn.boxes.get(link.from);
            const to = drawn.boxes.get(link.to);
            const line = from && to && topologyLine(from, to);
            return line ? [{ link, line }] : [];
        })
        : [];
    return (_jsxs("section", { "aria-label": label, className: cn('min-w-0', className), children: [_jsxs("div", { ref: map, className: "relative", children: [wide && (_jsx("svg", { "aria-hidden": true, className: "pointer-events-none absolute inset-0 size-full overflow-visible", children: lines.map(({ link, line }) => (_jsxs("g", { className: cn('transition-colors duration-300 ease-soft', LINE[link.status]), children: [_jsx("line", { x1: line.x1, y1: line.y1, x2: line.x2, y2: line.y2, stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeDasharray: DASH[link.status] }), link.directed && (_jsx("path", { d: "M-9 -5L1 0L-9 5Z", fill: "currentColor", transform: `translate(${line.x2} ${line.y2}) rotate(${(Math.atan2(line.y2 - line.y1, line.x2 - line.x1) * 180) / Math.PI})` }))] }, `${link.from} ${link.to}`))) })), _jsx("div", { className: cn('relative flex flex-col', wide ? 'gap-20' : 'gap-3'), children: rows.map((row) => (_jsx("ul", { className: cn('flex', wide ? 'justify-around gap-36' : 'flex-col gap-3'), children: row.map((node) => (_jsx("li", { className: cn('min-w-0', wide && 'w-60'), children: _jsx(NodeCard, { node: node, chosen: value === node.id, onChange: onChange, place: (card) => {
                                        if (card)
                                            cards.current.set(node.id, card);
                                        else
                                            cards.current.delete(node.id);
                                    } }) }, node.id))) }, row[0].row ?? 0))) }), lines.map(({ link, line }) => (_jsxs("span", { "aria-hidden": true, style: { left: line.middle.x, top: line.middle.y }, className: "absolute flex max-w-32 -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-md border border-border bg-surface px-2 py-1 text-xs tabular-nums text-foreground", children: [_jsx(LinkIcon, { status: link.status }), _jsx("span", { className: "min-w-0", children: link.label ?? link.statusLabel })] }, `${link.from} ${link.to}`)))] }), kept.length > 0 && (_jsx("ul", { "aria-label": words.topologyLinks, className: wide ? 'sr-only' : 'mt-4 divide-y divide-border/40 text-sm', children: kept.map((link) => (_jsxs("li", { className: "flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2", children: [_jsxs("span", { children: [words.topologyLink({ from: nameOf(link.from), to: nameOf(link.to) }), link.label && _jsxs("span", { className: "text-muted-foreground", children: [" \u00B7 ", link.label] })] }), _jsx(StatusBadge, { status: link.status, label: link.statusLabel })] }, `${link.from} ${link.to}`))) }))] }));
}
function LinkIcon({ status }) {
    const Icon = ICON[status];
    return _jsx(Icon, { className: cn('size-3.5 shrink-0', LINE[status]) });
}
function NodeCard({ node, chosen, onChange, place, }) {
    const inside = (_jsxs(_Fragment, { children: [_jsxs("span", { className: "flex items-center justify-between gap-2", children: [_jsxs("span", { className: "flex min-w-0 items-center gap-2 font-medium [&>svg]:size-4 [&>svg]:shrink-0", children: [node.icon, _jsx("span", { className: "truncate", children: node.name })] }), _jsx(StatusBadge, { status: node.status, label: node.statusLabel })] }), node.details?.map((detail, index) => (_jsx("span", { className: "mt-1 block text-xs tabular-nums text-muted-foreground", children: detail }, index)))] }));
    const card = cn(SECTION, 'block w-full bg-surface p-3 text-left text-sm dark:bg-surface');
    if (!onChange) {
        return (_jsx("div", { ref: place, className: card, children: inside }));
    }
    return (_jsx("button", { ref: place, type: "button", "aria-pressed": chosen, onClick: () => onChange(node.id), className: cn(card, PRESSABLE, 'hover:bg-surface-hover', chosen && 'border-foreground accent:border-brand'), children: inside }));
}
