/** A card's box in the map, in pixels. */
export interface TopologyBox {
    x: number;
    y: number;
    width: number;
    height: number;
}
/** A link drawn between two cards: its two ends, and the middle, where its words are. */
export interface TopologyLine {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    middle: {
        x: number;
        y: number;
    };
}
/** The line from a card's edge to another's, on the way from one middle to the other; none where the two touch. */
export declare function topologyLine(from: TopologyBox, to: TopologyBox): TopologyLine | null;
/** The rows of a map, the first on top, each with its nodes in the order given. */
export declare function topologyRows<Node extends {
    row?: number;
}>(nodes: readonly Node[]): Node[][];
