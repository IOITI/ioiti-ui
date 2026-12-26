import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from '../lib/utils.js';
import { useMessages } from './locale-context.js';
function Swatch({ color, shape = 'square' }) {
    const style = shape === 'dashed' || shape === 'marker' ? { borderColor: color } : { background: color };
    return (_jsx("span", { "aria-hidden": true, style: style, className: cn('inline-block shrink-0 transition-opacity duration-200', shape === 'square' && 'size-2.5 rounded-[3px]', shape === 'dot' && 'size-2 rounded-full', shape === 'line' && 'h-0.5 w-3.5 rounded-full', shape === 'dashed' && 'w-3.5 border-t-2 border-dashed', shape === 'marker' && 'h-3 border-l border-dashed') }));
}
/**
 * What the colours of a chart stand for, each with its swatch drawn as the chart draws it, and a figure
 * where there is one. With `onToggle`, each shows or hides its series. Also for an application's own charts.
 */
export function ChartLegend({ items, onToggle, label, className }) {
    const words = useMessages().chart;
    return (_jsx("ul", { "aria-label": label ?? words.legend, className: cn('flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs', className), children: items.map((item, index) => {
            const shown = item.shown !== false;
            const content = (_jsxs(_Fragment, { children: [_jsx(Swatch, { color: item.color, shape: item.shape }), _jsx("span", { className: cn(
                        // Struck through as its line leaves the chart, and back: the stroke's colour fades with the words'.
                        'line-through transition-[color,text-decoration-color] duration-200', shown ? 'text-text-secondary decoration-transparent forced-colors:no-underline' : 'text-muted-foreground'), children: item.label }), item.value !== undefined && (_jsxs(_Fragment, { children: [' ', _jsx("span", { className: "tabular-nums text-foreground", children: item.value })] }))] }));
            return (_jsx("li", { className: "inline-flex", children: onToggle ? (_jsx("button", { type: "button", "aria-pressed": shown, onClick: () => onToggle(index), className: cn('inline-flex cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-0.5 -mx-1.5 transition-colors hover:bg-surface-hover', !shown && '[&>[aria-hidden]]:opacity-40'), children: content })) : (_jsx("span", { className: "inline-flex items-center gap-1.5", children: content })) }, index));
        }) }));
}
