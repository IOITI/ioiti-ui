import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { currentFocusScope } from '../lib/focus-scope.js';
import { ariaKeyShortcuts, matchesStroke, parseKeys } from '../lib/keys.js';
import { seenPressed } from '../lib/pressed.js';
import { nameOf } from '../lib/words-of.js';
import { ShortcutsContext } from './shortcut-registry.js';
/** How long a key of a sequence ("g", then "o") waits for the next. */
const SEQUENCE_WAIT = 1000;
function typing(target) {
    if (!(target instanceof HTMLElement))
        return false;
    if (target.isContentEditable)
        return true;
    const tag = target.tagName;
    if (tag === 'TEXTAREA' || tag === 'SELECT')
        return true;
    if (tag !== 'INPUT')
        return false;
    const type = target.type;
    return !['button', 'checkbox', 'radio', 'range', 'submit', 'reset', 'color', 'file'].includes(type);
}
/** What presses a control of the browser's, and what moves in one. */
const PRESSED_BY = { enter: 'a[href], button, summary, select, input', space: 'button, summary, select, input' };
const MOVES = new Set(['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'pageup', 'pagedown', 'home', 'end', 'space']);
/**
 * Whether the browser gives this key to what has the focus, which has no handler to say so: a button's Enter, a slider's
 * arrows, those of a box that scrolls.
 */
function takenBy(target, { key, mod, ctrl, meta, alt }) {
    if (!(target instanceof HTMLElement) || mod || ctrl || meta || alt)
        return false;
    if (key in PRESSED_BY && target.matches(PRESSED_BY[key]))
        return true;
    if (!MOVES.has(key))
        return false;
    if (target.matches('select, input[type="radio"], input[type="range"], audio, video'))
        return true;
    return target.hasAttribute('tabindex') && (target.scrollHeight > target.clientHeight || target.scrollWidth > target.clientWidth);
}
/** Whether a control is on the page for a person: not taken out, nor hidden (a toolbar another one stands in for on a phone). */
const isShown = (control) => control.isConnected && (control.checkVisibility?.({ visibilityProperty: true }) ?? true);
/** Whether it can be pressed now. */
const isPressable = (control) => !control.matches(':disabled, [aria-disabled="true"]') && !control.closest('[inert]') && isShown(control);
/** The dialog that is open, the latest that holds the page: its keys are its own. */
const dialogOpen = () => currentFocusScope() ?? document.querySelector('[aria-modal="true"]');
/** Whether a shortcut is for now: nothing else keeps the keys, and what it would press can be. */
function isFor({ layer, control }, open) {
    if (open) {
        const opened = layer?.();
        if (opened && (opened === open || opened.contains(open) || open.contains(opened)))
            return true;
        return !!control && open.contains(control) && isPressable(control);
    }
    return !control || isPressable(control);
}
export function createShortcutRegistry() {
    const entries = new Map();
    const listeners = new Set();
    let next = 0;
    let snapshot = [];
    let pressed = [];
    const changed = () => {
        snapshot = Array.from(entries.values());
        for (const listener of listeners)
            listener();
    };
    const onKeyDown = (event) => {
        if (event.defaultPrevented || ['Shift', 'Control', 'Alt', 'Meta'].includes(event.key))
            return;
        const open = dialogOpen();
        if (open && ![...entries.values()].some((entry) => isFor(entry, open)))
            return;
        const now = event.timeStamp;
        pressed = [...pressed.filter((each) => now - each.at < SEQUENCE_WAIT), { stroke: event, at: now }].slice(-3);
        const inText = typing(event.target);
        for (const entry of entries.values()) {
            if (!entry.handler || !isFor(entry, open))
                continue;
            const held = entry.strokes.some((stroke) => stroke.mod || stroke.ctrl || stroke.meta);
            if (inText && !held && !entry.allowInInputs)
                continue;
            const last = pressed.slice(-entry.strokes.length);
            if (last.length !== entry.strokes.length)
                continue;
            if (!entry.strokes.every((stroke, index) => matchesStroke(last[index].stroke, stroke)))
                continue;
            if (!inText && takenBy(event.target, entry.strokes[entry.strokes.length - 1]))
                continue;
            event.preventDefault();
            // A key kept down presses a control once.
            if (entry.control && event.repeat)
                return;
            pressed = [];
            if (entry.control)
                seenPressed(entry.control);
            entry.handler(event);
            return;
        }
    };
    return {
        register(shortcut) {
            const id = ++next;
            const { control, description, keys } = shortcut;
            entries.set(id, {
                ...shortcut,
                id,
                strokes: parseKeys(keys),
                // A control's is what it is called as it is asked, and nothing while it is out of sight.
                get description() {
                    if (!control)
                        return description;
                    return isShown(control) ? (description ?? nameOf(control)) : undefined;
                },
            });
            // Its key is said with it by a screen reader, unless the application says so itself.
            const said = control?.hasAttribute('aria-keyshortcuts') ? undefined : ariaKeyShortcuts(keys);
            if (said)
                control?.setAttribute('aria-keyshortcuts', said);
            if (entries.size === 1)
                window.addEventListener('keydown', onKeyDown);
            changed();
            return () => {
                if (said)
                    control?.removeAttribute('aria-keyshortcuts');
                entries.delete(id);
                if (entries.size === 0)
                    window.removeEventListener('keydown', onKeyDown);
                changed();
            };
        },
        subscribe(listener) {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        list: () => snapshot,
        answering() {
            if (typing(document.activeElement))
                return [];
            const open = dialogOpen();
            return snapshot.filter((entry) => !!entry.control && !!entry.handler && isFor(entry, open));
        },
    };
}
// Outside IoitiProvider (a component rendered alone): one registry for the page.
const alone = createShortcutRegistry();
/** The registry of the application's shortcuts. */
export function useShortcutRegistry() {
    return useContext(ShortcutsContext) ?? alone;
}
/**
 * A keyboard shortcut, heard while the component that registers it is there: `mod+k` (⌘K or Ctrl K),
 * `g o` (G, then O), `?`. Given a description, ShortcutsDialog lists it. Keys without ⌘ or Ctrl are not
 * heard while text is typed, nor any while a dialog is open but the one of the layer it opens (`layer`), which closes it, and
 * those of the controls in it (`control`).
 */
export function useShortcut(keys, handler, options = {}) {
    const registry = useShortcutRegistry();
    const { description, group, enabled = true, allowInInputs = false, layer, control } = options;
    // The latest handler, without registering again at each render.
    const latest = useRef(handler);
    useEffect(() => {
        latest.current = handler;
    });
    const handles = handler !== null;
    // The control there now, read as each render is done: it may come after its shortcut, or be another one.
    const [pressed, setPressed] = useState(null);
    // oxlint-disable-next-line react-hooks/exhaustive-deps, react/set-state-in-effect -- the same element changes nothing
    useLayoutEffect(() => setPressed(control?.current ?? null));
    const waits = !!control && !pressed;
    useEffect(() => {
        if (!enabled || waits)
            return;
        return registry.register({
            keys,
            description,
            group,
            allowInInputs,
            handler: handles ? (event) => latest.current?.(event) : null,
            layer: layer ? () => layer.current : undefined,
            control: pressed ?? undefined,
        });
    }, [registry, keys, description, group, enabled, allowInInputs, handles, layer, waits, pressed]);
}
