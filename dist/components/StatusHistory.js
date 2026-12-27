import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef } from 'react';
import { useSlidingStrip } from '../lib/sliding-strip.js';
import { summariseStatusHistory } from '../lib/status-history.js';
import { cn } from '../lib/utils.js';
import { useMessages } from './locale-context.js';
// The tones keep their colours, in every accent.
const BLOCK = {
    ok: 'bg-positive',
    warning: 'bg-warning',
    down: 'bg-negative',
    unknown: 'bg-foreground/15',
    disabled: 'bg-foreground/10',
};
/**
 * The uptime strip: one block per slot of time, coloured by its state, and the whole said in words for a
 * screen reader, which reads the strip as one picture. The colours are never alone: the words carry them, the
 * provider's language's.
 */
export function StatusHistory({ slots, label, unit, summary, scale, className }) {
    const words = useMessages().status;
    const said = summary ?? summariseStatusHistory(slots, unit, words);
    const strip = useRef(null);
    // As a slot of time passes, the strip moves along by its block.
    const blocks = slots.map((slot) => ({ at: slot.at, className: cn('min-w-[2px] flex-1 rounded-[3px] transition-colors duration-300 ease-soft', BLOCK[slot.status]) }));
    useSlidingStrip(strip, blocks);
    return (_jsxs("div", { className: cn('min-w-0', className), children: [_jsx("div", { className: "overflow-x-clip", children: _jsx("div", { ref: strip, role: "img", "aria-label": words.historyName({ label, summary: said }), className: "relative flex h-8 gap-[2px]", children: blocks.map((block, index) => (_jsx("span", { className: block.className }, index))) }) }), scale && (_jsxs("div", { "aria-hidden": true, className: "mt-1.5 flex justify-between text-xs tabular-nums text-muted-foreground", children: [_jsx("span", { children: scale[0] }), _jsx("span", { children: scale[1] })] }))] }));
}
