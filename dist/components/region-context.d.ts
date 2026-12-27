import type { RefObject } from 'react';
/**
 * Whether the part of the page around it has been drawn already (`Region`): what comes in it then finds everything in its
 * place. `null` where nothing says so, a component drawn alone.
 */
export declare const RegionContext: import("react").Context<RefObject<boolean> | null>;
/** A part whose own items make room as they come and go (a `Room`): a message among them is moved with them, never by itself. */
export declare const MAKES_ROOM: RefObject<boolean>;
/**
 * A message the application draws under a condition of its own (`{error && <Alert>…</Alert>}`), nothing around it. One that
 * comes into a part of the page already drawn unfolds, what is around it making room; one that came with that part is simply
 * there. One that is taken out folds away where it was, unless its part goes with it. *folded* is told once it has.
 */
export declare function useRoomMade(box: RefObject<HTMLElement | null>, folded?: () => void): void;
/** What holds the place of an answer (a skeleton): what is drawn as it leaves came with the answer, not after it. */
export declare function useHoldsPlace(): void;
