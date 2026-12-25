import { createContext } from 'react';
/** Given by a live list to each of its rows, read by what draws the row (TableRow, LiveListItem); null outside one. */
export const LiveRowContext = createContext(null);
