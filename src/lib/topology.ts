// Where the links of a TopologyMap go: pure, from the boxes its cards take.

/** A card's box in the map, in pixels. */
export interface TopologyBox {
  x: number
  y: number
  width: number
  height: number
}

/** A link drawn between two cards: its two ends, and the middle, where its words are. */
export interface TopologyLine {
  x1: number
  y1: number
  x2: number
  y2: number
  middle: { x: number; y: number }
}

// Between a card's edge and the end of a line.
const AWAY = 6

const middleOf = (box: TopologyBox) => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 })

/** How far from a card's middle, along (dx, dy), its edge is: a share of the way to the other card's middle. */
const toEdge = (box: TopologyBox, dx: number, dy: number) =>
  Math.min(dx === 0 ? Infinity : box.width / 2 / Math.abs(dx), dy === 0 ? Infinity : box.height / 2 / Math.abs(dy))

/** The line from a card's edge to another's, on the way from one middle to the other; none where the two touch. */
export function topologyLine(from: TopologyBox, to: TopologyBox): TopologyLine | null {
  const a = middleOf(from)
  const b = middleOf(to)
  const dx = b.x - a.x
  const dy = b.y - a.y
  const length = Math.hypot(dx, dy)
  if (length === 0) return null
  const away = AWAY / length
  const start = toEdge(from, dx, dy) + away
  const end = 1 - toEdge(to, dx, dy) - away
  if (start >= end) return null
  const at = (share: number) => ({ x: a.x + dx * share, y: a.y + dy * share })
  const first = at(start)
  const last = at(end)
  return { x1: first.x, y1: first.y, x2: last.x, y2: last.y, middle: at((start + end) / 2) }
}

/** The rows of a map, the first on top, each with its nodes in the order given. */
export function topologyRows<Node extends { row?: number }>(nodes: readonly Node[]): Node[][] {
  const rows = new Map<number, Node[]>()
  for (const node of nodes) rows.set(node.row ?? 0, [...(rows.get(node.row ?? 0) ?? []), node])
  return [...rows].sort(([a], [b]) => a - b).map(([, row]) => row)
}

/** What a map draws: how wide it is, where each card stands, and the links between two of them, by their names. */
export interface TopologyDrawing {
  width: number
  height: number
  boxes: ReadonlyMap<string, TopologyBox>
  links: ReadonlyMap<string, { from: string; to: string }>
  /** The links just come, on their way: how much of each is drawn, and from which of its two ends. */
  coming?: ReadonlyMap<string, { share: number; backwards: boolean }>
}

export const linkKey = ({ from, to }: { from: string; to: string }) => `${from} ${to}`

const sameBox = (a: TopologyBox | undefined, b: TopologyBox) =>
  a !== undefined && a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height

/** Whether two sets of cards stand at the same places. */
export const sameBoxes = (a: ReadonlyMap<string, TopologyBox>, b: ReadonlyMap<string, TopologyBox>) =>
  a.size === b.size && [...b].every(([id, box]) => sameBox(a.get(id), box))

export const sameTopology = (a: TopologyDrawing, b: TopologyDrawing) =>
  a.width === b.width && sameBoxes(a.boxes, b.boxes) && [...b.links.keys()].every((key) => a.links.has(key))

/**
 * Each step from what a map draws to what it becomes, from 0 to 1: its cards on their way, a link that comes drawn from the
 * card that was there. `null` where the map is wider or narrower: its cards follow its edges at once.
 */
export function topologyGlide(from: TopologyDrawing, to: TopologyDrawing): ((progress: number) => TopologyDrawing) | null {
  if (from.width !== to.width) return null
  const mix = (a: number, b: number, progress: number) => a + (b - a) * progress
  return (progress) => ({
    ...to,
    boxes: new Map(
      [...to.boxes].map(([id, box]) => {
        const was = from.boxes.get(id) ?? box
        return [
          id,
          {
            x: mix(was.x, box.x, progress),
            y: mix(was.y, box.y, progress),
            width: mix(was.width, box.width, progress),
            height: mix(was.height, box.height, progress),
          },
        ]
      }),
    ),
    coming: new Map(
      [...to.links].flatMap(([key, link]) => {
        const before = from.coming?.get(key)
        if (from.links.has(key) && !before) return []
        const backwards = before?.backwards ?? (!from.boxes.has(link.from) && from.boxes.has(link.to))
        return [[key, { share: mix(before?.share ?? 0, 1, progress), backwards }]]
      }),
    ),
  })
}

/** A link as it is drawn, on its way or at rest; none where one of its cards is not there, or the two touch. */
export function lineIn(drawing: TopologyDrawing, link: { from: string; to: string }): TopologyLine | null {
  const from = drawing.boxes.get(link.from)
  const to = drawing.boxes.get(link.to)
  const line = from && to ? topologyLine(from, to) : null
  const coming = drawing.coming?.get(linkKey(link))
  if (!line || !coming) return line
  const { x1, y1, x2, y2 } = line
  const along = (share: number) => [x1 + (x2 - x1) * share, y1 + (y2 - y1) * share] as const
  if (coming.backwards) {
    const [x, y] = along(1 - coming.share)
    return { ...line, x1: x, y1: y }
  }
  const [x, y] = along(coming.share)
  return { ...line, x2: x, y2: y }
}
