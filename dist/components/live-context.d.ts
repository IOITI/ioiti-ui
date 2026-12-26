import type { LivePlace } from '../lib/live-rows.js';
/** Given by a live list to each of its rows, read by what draws the row (TableRow, LiveListItem); null outside one. */
export declare const LiveRowContext: import("react").Context<LivePlace | null>;
