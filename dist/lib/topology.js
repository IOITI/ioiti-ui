// Where the links of a TopologyMap go: pure, from the boxes its cards take.
// Between a card's edge and the end of a line.
const AWAY = 6;
const middleOf = (box) => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 });
/** How far from a card's middle, along (dx, dy), its edge is: a share of the way to the other card's middle. */
const toEdge = (box, dx, dy) => Math.min(dx === 0 ? Infinity : box.width / 2 / Math.abs(dx), dy === 0 ? Infinity : box.height / 2 / Math.abs(dy));
/** The line from a card's edge to another's, on the way from one middle to the other; none where the two touch. */
export function topologyLine(from, to) {
    const a = middleOf(from);
    const b = middleOf(to);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const length = Math.hypot(dx, dy);
    if (length === 0)
        return null;
    const away = AWAY / length;
    const start = toEdge(from, dx, dy) + away;
    const end = 1 - toEdge(to, dx, dy) - away;
    if (start >= end)
        return null;
    const at = (share) => ({ x: a.x + dx * share, y: a.y + dy * share });
    const first = at(start);
    const last = at(end);
    return { x1: first.x, y1: first.y, x2: last.x, y2: last.y, middle: at((start + end) / 2) };
}
/** The rows of a map, the first on top, each with its nodes in the order given. */
export function topologyRows(nodes) {
    const rows = new Map();
    for (const node of nodes)
        rows.set(node.row ?? 0, [...(rows.get(node.row ?? 0) ?? []), node]);
    return [...rows].sort(([a], [b]) => a - b).map(([, row]) => row);
}
