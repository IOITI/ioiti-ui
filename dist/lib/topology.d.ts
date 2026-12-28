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
/** What a map draws: how wide it is, where each card stands, and the links between two of them, by their names. */
export interface TopologyDrawing {
    width: number;
    height: number;
    boxes: ReadonlyMap<string, TopologyBox>;
    links: ReadonlyMap<string, {
        from: string;
        to: string;
    }>;
    /** The links just come, on their way: how much of each is drawn, and from which of its two ends. */
    coming?: ReadonlyMap<string, {
        share: number;
        backwards: boolean;
    }>;
}
export declare const linkKey: ({ from, to }: {
    from: string;
    to: string;
}) => string;
/** Whether two sets of cards stand at the same places. */
export declare const sameBoxes: (a: ReadonlyMap<string, TopologyBox>, b: ReadonlyMap<string, TopologyBox>) => boolean;
export declare const sameTopology: (a: TopologyDrawing, b: TopologyDrawing) => boolean;
/**
 * Each step from what a map draws to what it becomes, from 0 to 1: its cards on their way, a link that comes drawn from the
 * card that was there. `null` where the map is wider or narrower: its cards follow its edges at once.
 */
export declare function topologyGlide(from: TopologyDrawing, to: TopologyDrawing): ((progress: number) => TopologyDrawing) | null;
/** A link as it is drawn, on its way or at rest; none where one of its cards is not there, or the two touch. */
export declare function lineIn(drawing: TopologyDrawing, link: {
    from: string;
    to: string;
}): TopologyLine | null;
