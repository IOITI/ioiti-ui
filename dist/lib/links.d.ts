import type { MouseEvent } from 'react';
/**
 * A click that follows a link in this tab. One the browser opens elsewhere (with ⌘, Ctrl, Shift or Alt:
 * another tab or window) is left to it, and leaves the page as it is. React's event, or the browser's own.
 */
export declare function isPlainClick(event: Pick<MouseEvent, 'button' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey'>): boolean;
/**
 * Returns a safe href, or null if the URL must not become a link.
 * Uses the same URL parser the browser uses, so obfuscation tricks
 * (case, tabs/newlines, leading spaces, backslashes) can't slip through.
 */
export declare function safeHref(raw: string | null | undefined, allowed?: string[]): string | null;
