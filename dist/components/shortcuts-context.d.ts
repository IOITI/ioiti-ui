import type { RefObject } from 'react';
import type { ShortcutRegistry } from './shortcut-registry.js';
export declare function createShortcutRegistry(): ShortcutRegistry;
/** The registry of the application's shortcuts. */
export declare function useShortcutRegistry(): ShortcutRegistry;
interface ShortcutOptions {
    description?: string;
    group?: string;
    /** Off for now: neither heard nor listed. */
    enabled?: boolean;
    allowInInputs?: boolean;
    /** The layer it opens (a drawer, a dialog's content): heard while that layer is open, to close it. */
    layer?: RefObject<Element | null>;
    /**
     * The control it presses, one of the application's own (a `Button` takes `shortcut`): heard while it can be pressed, in the
     * dialog that holds it too, once however long the key is held. It is seen pressed, its key is said with it and shown beside
     * it while Alt is held, and it is listed by its own words.
     */
    control?: RefObject<HTMLElement | null>;
}
/**
 * A keyboard shortcut, heard while the component that registers it is there: `mod+k` (⌘K or Ctrl K),
 * `g o` (G, then O), `?`. Given a description, ShortcutsDialog lists it. Keys without ⌘ or Ctrl are not
 * heard while text is typed, nor any while a dialog is open but the one of the layer it opens (`layer`), which closes it, and
 * those of the controls in it (`control`).
 */
export declare function useShortcut(keys: string, handler: ((event: KeyboardEvent) => void) | null, options?: ShortcutOptions): void;
export {};
