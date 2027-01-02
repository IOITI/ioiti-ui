import React from 'react';
export interface AnimatedNumberProps {
    /** Numeric value to animate to */
    value: number;
    /** Number of decimal places (default: 0) */
    decimals?: number;
    /** Prepend text or currency symbol (e.g. "$", "+") */
    prefix?: string;
    /** Append text (e.g. "%", " users", "ms") */
    suffix?: string;
    /** ioiti-ui: the value as written (the application's formats: sign, currency and %), in place of the formatting below: the
     * digits that changed move, the rest stays. */
    text?: string;
    /** Spring physics stiffness. ioiti-ui: given, the digits move on a spring in place of the design's curve, what of it is
     * not given being `springGentle`'s. */
    stiffness?: number;
    /** Spring physics damping. ioiti-ui: as `stiffness`. */
    damping?: number;
    /** Mass of spring. ioiti-ui: as `stiffness`. */
    mass?: number;
    /** Format as locale string (e.g. "1,250") */
    useGrouping?: boolean;
    /** Compact notation (ioiti-ui: as the interface's locale writes it, e.g. 1.2m, 45k in British English) */
    compact?: boolean;
    /** Custom class name */
    className?: string;
}
export declare const AnimatedNumber: React.FC<AnimatedNumberProps>;
