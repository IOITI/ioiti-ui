import type { ReactNode } from 'react';
import type { HealthStatus } from '../lib/health.js';
/** One thing of a TopologyMap: a server, a database, what they all go through. */
export interface TopologyNode {
    id: string;
    name: string;
    /** Drawn before its name. */
    icon?: ReactNode;
    status: HealthStatus;
    /** Its state in the application's own word ("Leads", "Ready"); the provider's language's by default ("Up"). */
    statusLabel?: string;
    /** What else it says, a line each: short. */
    details?: ReactNode[];
    /** The row it stands in, from the top (0 by default); those of one row stand side by side, in the order given. */
    row?: number;
}
/** What goes from one node of a TopologyMap to another. */
export interface TopologyLink {
    from: string;
    to: string;
    status: HealthStatus;
    /** Its state in the application's own word; the provider's language's by default ("Up"). */
    statusLabel?: string;
    /** What it says of itself: a delay, a rate ("9 ms"). */
    label?: string;
    /** What goes along it goes one way: an arrow at its end. */
    directed?: boolean;
}
/** The props of `TopologyMap`. */
export interface TopologyMapProps {
    /** What it shows, a card each, two or three a row. */
    nodes: TopologyNode[];
    /** What goes between them; a link to a node that is not there is left out. */
    links: TopologyLink[];
    /** What it is the map of ("The servers of the shop"): its name for a screen reader. */
    label: string;
    /** The node chosen, whose details the page shows. */
    value?: string | null;
    /** Makes each node a button; given the node pressed. */
    onChange?: (id: string) => void;
    /** Added to its outermost element. */
    className?: string;
}
/**
 * What runs, and how each part reaches the others: servers and the copies between them, sites, what they all go
 * through. Each node is a card with its state in a word; each link a line in its tone, with what it says of itself.
 * Where there is no room the cards stand one under the other, and the links are a list under them, which a screen reader
 * reads everywhere.
 *
 * It lives: a card that changes place glides there with its links, one that comes fades in as its link is drawn to it, one
 * that goes fades with its own; a state that changes marks its card for a moment.
 */
export declare function TopologyMap({ nodes, links, label, value, onChange, className }: TopologyMapProps): import("react").JSX.Element;
