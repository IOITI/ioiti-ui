const finite = (value) => typeof value === 'number' && Number.isFinite(value);
/** The milliseconds of a moment; NaN where it is none. */
export function msOf(t) {
    return typeof t === 'number' ? t : new Date(t).getTime();
}
const formatters = new Map();
const offsets = new Map();
/** An offset changes on a quarter of an hour at most: one reckoning serves the fifteen minutes. */
const OFFSET_STEP = 900;
function formatterFor(timeZone) {
    let formatter = formatters.get(timeZone);
    if (!formatter) {
        // i18n-exempt: a date's parts read as numbers, never shown.
        formatter = new Intl.DateTimeFormat('en-US', {
            timeZone,
            hourCycle: 'h23',
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
            hour: 'numeric',
            minute: 'numeric',
            second: 'numeric',
        });
        formatters.set(timeZone, formatter);
    }
    return formatter;
}
/** Seconds to add to a moment of UTC (in seconds) to read it as the wall clock of `timeZone`. */
export function zoneOffsetSeconds(seconds, timeZone) {
    const step = Math.floor(seconds / OFFSET_STEP);
    const key = `${timeZone}|${step}`;
    const known = offsets.get(key);
    if (known !== undefined)
        return known;
    const instant = step * OFFSET_STEP;
    const parts = {};
    for (const part of formatterFor(timeZone).formatToParts(new Date(instant * 1000))) {
        if (part.type !== 'literal')
            parts[part.type] = Number(part.value);
    }
    const wallClock = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second) / 1000;
    const offset = wallClock - instant;
    offsets.set(key, offset);
    return offset;
}
/** A moment (milliseconds) as the chart must be given it to show the wall clock of `timeZone`: seconds. */
export function chartTime(ms, timeZone) {
    const seconds = Math.floor(ms / 1000);
    return seconds + zoneOffsetSeconds(seconds, timeZone);
}
const isBar = (item) => 'open' in item || 'high' in item || 'low' in item || 'close' in item;
function barOf(item, t, time) {
    const { open, high, low, close } = item;
    if (!finite(open) || !finite(high) || !finite(low) || !finite(close))
        return null;
    if (high < Math.max(open, close, low) || low > Math.min(open, close))
        return null;
    const volume = finite(item.volume) && item.volume >= 0 ? item.volume : null;
    return { t, time, open, high, low, close, volume, given: item };
}
/** A bar given alone (one that moves, `live`): as the chart holds it, or null where it cannot be drawn. */
export function barFrom(item, timeZone) {
    const t = msOf(item.t);
    return Number.isFinite(t) ? barOf(item, t, chartTime(t, timeZone)) : null;
}
/**
 * The bars and gaps, in order, each moment once (the last given of it), shifted to the time zone. A bar that cannot be
 * drawn is left out and counted. Where the clocks go back, an hour of wall-clock times comes twice: the library takes
 * each time after the one before, and the second hour is left out (it is no error).
 */
export function prepare(data, timeZone) {
    let dropped = 0;
    const byMoment = new Map();
    for (const item of data) {
        const t = msOf(item.t);
        if (!Number.isFinite(t)) {
            dropped += 1;
            continue;
        }
        byMoment.delete(t);
        byMoment.set(t, item);
    }
    const bars = [];
    const points = [];
    const moments = new Map();
    let last = Number.NEGATIVE_INFINITY;
    for (const [t, item] of [...byMoment].sort((a, b) => a[0] - b[0])) {
        const time = chartTime(t, timeZone);
        if (time <= last)
            continue;
        if (!isBar(item)) {
            points.push({ time });
            moments.set(time, t);
            last = time;
            continue;
        }
        const bar = barOf(item, t, time);
        if (!bar) {
            dropped += 1;
            continue;
        }
        bars.push(bar);
        points.push({ time, open: bar.open, high: bar.high, low: bar.low, close: bar.close });
        moments.set(time, t);
        last = time;
    }
    return { bars, points, moments, dropped };
}
/** A line's values, in order and shifted, as the library takes them; `null` a gap. */
export function lineOf(points, timeZone) {
    const timed = points
        .map((point) => ({ t: msOf(point.t), value: point.value }))
        .filter((point) => Number.isFinite(point.t))
        .sort((a, b) => a.t - b.t);
    const drawn = [];
    let last = Number.NEGATIVE_INFINITY;
    for (const point of timed) {
        const time = chartTime(point.t, timeZone);
        if (time <= last)
            continue;
        drawn.push(finite(point.value) ? { time, value: point.value } : { time });
        last = time;
    }
    return drawn;
}
/** A trend's points, each in the colour of its direction since the value before: rising, or falling. */
export function trendOf(points, rising, falling) {
    let before = null;
    return points.map((point) => {
        if (!('value' in point))
            return point;
        const colour = before === null || point.value >= before ? rising : falling;
        before = point.value;
        return { ...point, color: colour };
    });
}
/** The index of the last of `times` (in order) at or before `time`; -1 where all come after it. */
export function atOrBefore(times, time) {
    let low = 0;
    let high = times.length - 1;
    let found = -1;
    while (low <= high) {
        const middle = (low + high) >> 1;
        if (times[middle] <= time) {
            found = middle;
            low = middle + 1;
        }
        else {
            high = middle - 1;
        }
    }
    return found;
}
/** The length of a bar: the shortest step between two, in the chart's seconds; none for a single bar. */
export function stepOf(times) {
    let step = Number.POSITIVE_INFINITY;
    for (let index = 1; index < times.length; index += 1)
        step = Math.min(step, times[index] - times[index - 1]);
    return step;
}
/**
 * The markers on the bars they fall in, in order: a moment before the first bar, or after a bar by its length or more
 * (in a pause, past the last), marks none.
 */
export function placeMarkers(markers, times, timeZone) {
    if (times.length === 0)
        return [];
    const step = stepOf(times);
    const placed = [];
    markers.forEach((marker, index) => {
        const t = msOf(marker.t);
        if (!Number.isFinite(t))
            return;
        const time = chartTime(t, timeZone);
        const at = atOrBefore(times, time);
        if (at < 0 || time - times[at] >= step)
            return;
        const above = (marker.position ?? 'above') === 'above';
        const price = finite(marker.price) ? marker.price : undefined;
        placed.push({
            id: String(index),
            time: times[at],
            position: price === undefined ? (above ? 'aboveBar' : 'belowBar') : above ? 'atPriceTop' : 'atPriceBottom',
            shape: marker.shape ?? 'circle',
            tone: marker.tone ?? 'neutral',
            text: marker.label ?? '',
            ...(price === undefined ? {} : { price }),
        });
    });
    return placed.sort((a, b) => a.time - b.time);
}
const MIN_DECIMALS = 2;
const MAX_DECIMALS = 5;
/** Decimals the prices are given with, read from the first bars: from 2 to 5 (a price under one has three, say). */
export function decimalsOf(bars) {
    let decimals = MIN_DECIMALS;
    for (const bar of bars.slice(0, 200)) {
        for (const value of [bar.open, bar.high, bar.low, bar.close]) {
            const text = String(value);
            const point = text.indexOf('.');
            if (point !== -1 && !text.includes('e'))
                decimals = Math.max(decimals, text.length - point - 1);
        }
        if (decimals >= MAX_DECIMALS)
            return MAX_DECIMALS;
    }
    return decimals;
}
