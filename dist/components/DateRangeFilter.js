import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef } from 'react';
import { Button, buttonClassName } from './ui/button.js';
import { DateRangePicker } from './ui/date-picker.js';
import { useMessages } from './locale-context.js';
import { ALL_TIME, lastDays, rangeParams } from '../lib/dateRange.js';
import { onlyOne, useSentMark } from '../lib/sent-mark.js';
/** The days of the presets offered by default, each named in the provider's words ("7 days": `date.lastDays`). */
const PRESET_DAYS = [7, 30, 90];
// The fill of the range chosen, which goes from one button to the next.
const FILL = {
    className: buttonClassName({ variant: 'primary', size: 'sm' }),
    bare: { 'background-color': 'transparent', 'background-image': 'none', 'border-color': 'transparent', 'box-shadow': 'none' },
    behind: true,
};
/**
 * Presets first (the ranges people actually ask for), the calendar for anything else: in the provider's words, its
 * locale and its first day of the week (IoitiProvider).
 */
export function DateRangeFilter({ value, onChange, presets, allTime = true, today, minDate, maxDate, }) {
    const words = useMessages().date;
    const box = useRef(null);
    useSentMark(() => onlyOne(box.current, ':scope > [aria-pressed="true"]'), FILL);
    const offered = presets ?? PRESET_DAYS.map((days) => ({ label: words.lastDays(days), days }));
    const isAllTime = !value.from && !value.to;
    const current = rangeParams(value);
    const rangeOf = (preset) => preset.range ?? lastDays(preset.days ?? 1, today);
    const isPreset = (preset) => {
        const range = rangeParams(rangeOf(preset));
        return range.from === current.from && range.to === current.to;
    };
    return (_jsxs("div", { ref: box, className: "isolate flex max-w-full flex-wrap items-center gap-2", children: [offered.map((preset) => (_jsx(Button, { 
                // Filled: the one cue that says which range the page shows.
                variant: isPreset(preset) ? 'primary' : 'outline', size: "sm", "aria-pressed": isPreset(preset), onClick: () => onChange(rangeOf(preset)), children: preset.label }, preset.label))), allTime && (_jsx(Button, { variant: isAllTime ? 'primary' : 'outline', size: "sm", "aria-pressed": isAllTime, onClick: () => onChange(ALL_TIME), children: words.allTime })), _jsx(DateRangePicker, { value: value, onChange: onChange, placeholder: words.customRange, align: "end", minDate: minDate, maxDate: maxDate })] }));
}
