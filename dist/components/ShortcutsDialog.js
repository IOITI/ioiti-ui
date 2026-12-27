import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useSyncExternalStore } from 'react';
import { useControllableState } from '../lib/controllable.js';
import { Kbd } from './Kbd.js';
import { useMessages } from './locale-context.js';
import { useShortcut, useShortcutRegistry } from './shortcuts-context.js';
import { Dialog } from './ui/settle-modal.js';
// Where the words of a line put its keys, drawn as key caps: the sentence is written around this mark, and split at it.
const KEYS_MARK = '\u0000';
/**
 * What it lists: every shortcut described, but the one that opens it; once, when two parts register the same keys for the
 * same thing (a second sidebar's ⌘B).
 */
function listedOf(all, keys) {
    const seen = new Set();
    return all.filter((shortcut) => {
        const { description } = shortcut;
        const id = `${shortcut.keys}\n${description}`;
        if (!description || shortcut.keys === keys || seen.has(id))
            return false;
        seen.add(id);
        return true;
    });
}
/** A line of words, its keys drawn where they put them (none drawn where an application's words name none). */
function WithKeys({ words, keys }) {
    const [before, ...after] = words(KEYS_MARK).split(KEYS_MARK);
    return (_jsxs("p", { children: [before, after.length > 0 && (_jsxs(_Fragment, { children: [_jsx(Kbd, { keys: keys }), after.join('')] }))] }));
}
/**
 * The application's keyboard shortcuts, listed by group with their keys: those registered with a
 * description (`useShortcut`) and those of the page's buttons (`shortcut`), in their words, while they are on the page. `?`
 * opens and closes it, once there is a shortcut to list; AppShell draws it.
 */
export function ShortcutsDialog({ open, defaultOpen = false, onOpenChange, title: givenTitle, keys = '?' }) {
    // Its words in the provider's language, the title given over its own.
    const words = useMessages().shortcuts;
    const title = givenTitle ?? words.title;
    const [shown, setShown] = useControllableState(open, defaultOpen, onOpenChange);
    const registry = useShortcutRegistry();
    const all = useSyncExternalStore(registry.subscribe, registry.list, registry.list);
    const listed = shown ? listedOf(all, keys) : [];
    // Closed, whether there may be one is enough: a button's words are read from the page once they are to be shown.
    const some = all.some((shortcut) => shortcut.keys !== keys && (shortcut.control || shortcut.description));
    // Its keys open it, and close it: heard while it is the dialog open (`layer`), where every other shortcut waits.
    const content = useRef(null);
    useShortcut(keys ?? '', () => (shown || listedOf(all, keys).length > 0) && setShown(!shown), {
        description: some ? words.showShortcuts : undefined,
        group: words.general,
        enabled: keys !== null,
        layer: content,
    });
    const groups = new Map();
    for (const shortcut of listed) {
        // A button's own key goes with its page.
        const group = shortcut.group ?? (shortcut.control ? words.onThisPage : words.general);
        groups.set(group, [...(groups.get(group) ?? []), shortcut]);
    }
    // Where buttons have a key of their own, it can be seen beside each too, while Alt is held.
    const byButtons = listed.some((shortcut) => shortcut.control);
    return (_jsx(Dialog, { open: shown, onOpenChange: setShown, title: title, size: "md", children: _jsxs("div", { ref: content, className: "flex flex-col gap-5", children: [Array.from(groups.entries()).map(([group, shortcuts]) => (_jsxs("section", { children: [_jsx("h3", { className: "mb-2 text-xs font-medium text-text-secondary", children: group }), _jsx("dl", { className: "flex flex-col divide-y divide-border/40 text-sm", children: shortcuts.map((shortcut) => (_jsxs("div", { className: "flex items-center justify-between gap-4 py-2", children: [_jsx("dt", { className: "text-foreground", children: shortcut.description }), _jsx("dd", { children: _jsx(Kbd, { keys: shortcut.keys }) })] }, `${shortcut.keys}\n${shortcut.description}`))) })] }, group))), (keys || byButtons) && (_jsxs("div", { className: "flex flex-col gap-1.5 text-xs text-muted-foreground", children: [byButtons && _jsx(WithKeys, { words: words.heldShows, keys: "alt" }), keys && _jsx(WithKeys, { words: words.showAgain, keys: keys })] }))] }) }));
}
