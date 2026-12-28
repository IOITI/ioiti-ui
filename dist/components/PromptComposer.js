import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUp, Square } from 'lucide-react';
import { useChanged } from '../lib/changed.js';
import { useControllableState } from '../lib/controllable.js';
import { endGlide, glideSize, sizeOf } from '../lib/gliding-size.js';
import { DISABLED, FADES_IN, PRESSABLE } from '../lib/recipes.js';
import { cn } from '../lib/utils.js';
import { Hint } from './Hint.js';
import { useFormat, useMessages } from './locale-context.js';
import { Room } from './Room.js';
import { useClearOfToasts } from './toast-context.js';
import { Unfold } from './Unfold.js';
/** Whether a drag carries files (a selection of text does not). */
function carriesFiles(event) {
    return Array.from(event.dataTransfer?.types ?? []).includes('Files');
}
// A line of the field when the browser says none (jsdom): its text is 14 px on 1.5.
const FALLBACK_LINE_HEIGHT = 21;
/**
 * A request typed to an assistant: a field that grows with its text, sent with Enter (a new line with
 * Shift+Enter; on a touch screen, Enter is a new line and the button sends), stopped while it is
 * answered, and requests to start from. What it goes with is shown above the field (`attachments`), and
 * files dropped on it or pasted into it are handed over (`onFiles`).
 */
export function PromptComposer({ value: valueProp, defaultValue = '', onChange, onSubmit, onStop, pending = false, disabled = false, disabledReason, label, hideLabel = false, placeholder, suggestions = [], footer, controls, maxLength, minRows = 2, maxRows = 10, floating = false, attachments, onFiles, className, }) {
    const id = useId();
    const { formatNumber } = useFormat();
    const words = useMessages().ai;
    // Its text, held by the page or by itself (useControllableState).
    const [value, setValue] = useControllableState(valueProp, defaultValue, onChange);
    const field = useRef(null);
    const whole = useRef(null);
    useClearOfToasts(whole);
    // A drag of files over the frame: entered and left once for each element under it, so counted.
    const [dragged, setDragged] = useState(0);
    const takesFiles = !!onFiles && !disabled;
    const over = maxLength !== undefined && value.length > maxLength;
    const canSend = !disabled && !pending && value.trim() !== '' && !over;
    // Its height follows its text, from minRows to maxRows: it glides there, from where it was.
    const drawn = useRef(false);
    useLayoutEffect(() => {
        const element = field.current;
        if (!element)
            return;
        const style = window.getComputedStyle(element);
        const line = Number.parseFloat(style.lineHeight) || FALLBACK_LINE_HEIGHT;
        const padding = (Number.parseFloat(style.paddingTop) || 0) + (Number.parseFloat(style.paddingBottom) || 0);
        const was = drawn.current ? sizeOf(element, 'height') : null;
        drawn.current = true;
        endGlide(element);
        element.style.height = 'auto';
        const wanted = Math.max(element.scrollHeight, line * minRows + padding);
        const least = sizeOf(element, 'height');
        element.style.height = `${Math.min(wanted, line * maxRows + padding)}px`;
        if (was !== null)
            glideSize(element, 'height', was, { least });
    }, [value, minRows, maxRows]);
    function send() {
        if (!canSend)
            return;
        onSubmit(value.trim());
        // Held by itself, its text is emptied once sent; held by the page, the page empties it (or keeps it).
        if (valueProp === undefined)
            setValue('');
    }
    function onKeyDown(event) {
        if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing)
            return;
        // On a touch screen, Enter is the keyboard's new line: the button sends.
        if (window.matchMedia?.('(pointer: coarse)').matches)
            return;
        event.preventDefault();
        send();
    }
    function onPaste(event) {
        const files = Array.from(event.clipboardData?.files ?? []);
        if (!takesFiles || files.length === 0)
            return;
        event.preventDefault();
        onFiles?.(files);
    }
    const dropping = takesFiles && dragged > 0;
    const frameDrag = takesFiles
        ? {
            onDragEnter: (event) => {
                if (!carriesFiles(event))
                    return;
                event.preventDefault();
                setDragged((count) => count + 1);
            },
            onDragOver: (event) => {
                if (!carriesFiles(event))
                    return;
                event.preventDefault();
                event.dataTransfer.dropEffect = 'copy';
            },
            onDragLeave: (event) => {
                if (carriesFiles(event))
                    setDragged((count) => Math.max(0, count - 1));
            },
            onDrop: (event) => {
                const files = Array.from(event.dataTransfer?.files ?? []);
                setDragged(0);
                if (files.length === 0)
                    return;
                event.preventDefault();
                onFiles?.(files);
            },
        }
        : {};
    function suggest(prompt) {
        setValue(prompt);
        const element = field.current;
        if (!element)
            return;
        element.focus();
        // At the end of what it put, once React has written it.
        requestAnimationFrame(() => element.setSelectionRange(prompt.length, prompt.length));
    }
    const stops = pending && onStop !== undefined;
    const stopped = useChanged(stops);
    const reason = disabled && !pending ? disabledReason : undefined;
    const sendButton = (_jsx("button", { type: "button", onClick: send, disabled: !canSend, "aria-label": words.send, className: cn('grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground', PRESSABLE, 'accent:bg-(image:--brand-fill) accent:text-brand-fill-foreground'), children: _jsx(ArrowUp, { className: "size-4", "aria-hidden": true }) }));
    return (_jsxs("div", { ref: whole, className: cn('min-w-0', className), children: [_jsx("label", { htmlFor: id, className: cn('mb-1.5 block text-sm font-medium text-foreground', hideLabel && 'sr-only'), children: label }), suggestions.length > 0 && (_jsx("div", { className: "mb-2 flex flex-wrap gap-1.5", role: "group", "aria-label": words.suggestions, children: suggestions.map((suggestion) => (_jsx("button", { type: "button", disabled: disabled || pending, onClick: () => suggest(suggestion.prompt), className: cn('cursor-pointer rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted-foreground transition-colors duration-150 hover:border-border-hover hover:text-foreground', DISABLED), children: suggestion.label }, suggestion.label))) })), _jsxs("div", { ...frameDrag, "data-dropping": dropping || undefined, className: cn('rounded-2xl border border-border bg-surface transition-colors duration-150 focus-within:border-border-hover', 
                // Glass's edge would hide the border that shows its focus: the focus is said over it. An ink's outline too:
                // there it takes the grey of a field's focus, the accent's where there is one (fieldBorder()).
                floating &&
                    'shadow-elevated glass-float glass:focus-within:border-border-hover inked:focus-within:border-muted-foreground accent:inked:focus-within:border-brand', 
                // Files dragged over it: where they would go.
                dropping && 'border-dashed border-muted-foreground bg-surface-hover accent:border-brand'), children: [_jsx(Unfold, { children: attachments && (_jsx(Room, { className: "flex flex-wrap gap-1.5 px-3 pt-2.5", role: "group", "aria-label": words.attachments, children: attachments })) }), _jsx("textarea", { ref: field, id: id, value: value, rows: minRows, placeholder: placeholder, disabled: disabled, "aria-invalid": over || undefined, onChange: (event) => setValue(event.target.value), onKeyDown: onKeyDown, onPaste: onPaste, className: "block w-full resize-none overflow-y-auto data-gliding:overflow-y-hidden bg-transparent px-3.5 pt-3 text-sm leading-normal text-foreground outline-none placeholder:text-text-subtle disabled:cursor-not-allowed disabled:opacity-50" }), _jsxs("div", { className: "flex items-center justify-between gap-3 px-3 pb-2.5 pt-1", children: [_jsxs("div", { className: "flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1", children: [controls && _jsx("div", { className: "-ml-1 flex min-w-0 flex-wrap items-center gap-1", children: controls }), _jsxs("div", { className: "min-w-0 max-w-full truncate text-xs text-muted-foreground", children: [maxLength !== undefined && (_jsxs("span", { className: cn('tabular-nums', over && 'text-negative'), children: [formatNumber(value.length), " / ", formatNumber(maxLength), footer ? ' · ' : ''] })), footer] })] }), _jsx("span", { className: cn('grid shrink-0', stopped && FADES_IN), children: stops ? (_jsx("button", { type: "button", onClick: onStop, "aria-label": words.stop, className: cn('grid size-8 shrink-0 place-items-center rounded-full border border-border bg-surface-hover text-foreground', PRESSABLE), children: _jsx(Square, { className: "size-3.5 fill-current", "aria-hidden": true }) })) : reason ? (_jsx(Hint, { content: reason, wrap: true, children: sendButton })) : (sendButton) }, stops ? 'stop' : 'send')] })] })] }));
}
