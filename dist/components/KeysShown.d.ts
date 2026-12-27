import type { ShortcutRegistry } from './shortcut-registry.js';
/**
 * The keys of the buttons in sight, each at the corner of its own while Alt is held (IoitiProvider draws it): for the eye
 * alone, a screen reader being told each button's key with its name. Not while text is typed, where Alt writes. Internal.
 */
export declare function KeysShown({ registry }: {
    registry: ShortcutRegistry;
}): import("react").ReactPortal | null;
