import type { RefObject } from 'react';
/**
 * Lays *part* over the page while *on*, growing from its place, and puts it back as it turns false; *on* as it is first
 * drawn, it is simply there. *held* is what it holds under its header, *className* its own, which what keeps its place takes;
 * *press*, a press beside it.
 */
export declare function useLaidOver(part: RefObject<HTMLElement | null>, held: RefObject<HTMLElement | null>, { on, className, press }: {
    on: boolean;
    className?: string;
    press: () => void;
}): void;
