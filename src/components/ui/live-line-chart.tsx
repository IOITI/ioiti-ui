"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { useReducedMotionConfig } from "framer-motion";
import {
  clamp,
  cx,
  muted,
  Tooltip,
  // ioiti-ui: the numbers and percentages in the interface's locale.
  useChartFormat,
  useDismissOutside,
  useElementWidth,
} from "../../lib/chart-primitives.js";
import {
  buildFrame,
  valueAt,
  visibleExtent,
  type TimestampedPoint,
} from "../../lib/dashboard-chart-utils.js";

import { AXIS_COLOUR, GRID_COLOUR } from "../../lib/chart-colours.js";
import { PRESSABLE } from "../../lib/recipes.js";
import { useBeat } from "../../lib/beat.js";
import { useRoomyHeight } from "../../lib/room-to-spare.js";
import { MovesContext, useMoves, useStale } from "../freshness-context.js";
import { LiveDot } from "../LiveDot.js";
// ioiti-ui: the words in the interface's language, and its formats.
import { useFormat, useMessages } from "../locale-context.js";
import { MovingFigure } from "../MovingFigure.js";

export { buildFrame, valueAt, visibleExtent } from "../../lib/dashboard-chart-utils.js";

/* -------------------------------------------------------------------------- */
/*  LiveLineChart                                                             */
/*                                                                            */
/*  A real-time line that scrolls right-to-left. Hover to pause and inspect.   */
/*  Draws straight into the DOM at 60fps without re-rendering React.           */
/* -------------------------------------------------------------------------- */

export interface LiveLineChartProps {
  /**
   * Your data feed. Called once; call `push(value)` whenever a new reading arrives
   * and return a cleanup function (close the socket, clear the timer…).
   */
  source?: (push: (value: number, time?: number) => void) => void | (() => void);
  /** Values already known, oldest → newest, spaced `intervalMs` apart and ending now */
  initial?: number[];
  /** ioiti-ui: values already known with their own times (ms), oldest → newest: what the tab kept of a feed. */
  initialPoints?: TimestampedPoint[];
  /** How often readings arrive, roughly. Also the small delay that makes motion silky (default 1000) */
  intervalMs?: number;
  /** Seconds visible on screen (default 60) */
  windowSeconds?: number;
  height?: number;
  color?: string;
  unit?: string;
  /** ioiti-ui: a reading: as the interface's locale writes it by default, to a tenth at most ("1,234.5"). */
  formatValue?: (n: number) => string;
  /**
   * ioiti-ui: the y-axis labels (EasyUI's compact numbers, in the interface's locale by default: "1.2k"), short enough
   * for the left margin.
   */
  formatTick?: (n: number) => string;
  /**
   * ioiti-ui: the change over the window as the readout says it (latest minus the value at the window's start), in
   * the series' own units, as `formatValue` takes them: a difference, never a percentage. EasyUI gave a percentage
   * of the first value ever pushed, which means nothing for a value that is itself a percentage.
   */
  formatChange?: (change: number) => string;
  domain?: [number, number];
  /** Big current value + pause button above the chart (default true) */
  showReadout?: boolean;
  /**
   * ioiti-ui: the digits of its current value that changed move, as KpiTile's: for one whose readings come further apart
   * than the digits move (320 ms), which are else shown at once. By itself in a `QueryState` that says how often it asks
   * (`every`).
   */
  animate?: boolean;
  /**
   * ioiti-ui: its latest value is old: what sends them stopped. It is muted, its change with it, a screen reader hears that
   * it is stale, and the button beside it says that it waits, no longer that it is live. By itself in a `QueryState` that
   * says how often it asks (`every`).
   */
  stale?: boolean;
  /** ioiti-ui: its name for a screen reader: "Live chart of the last 60 s, currently 42" by default, in its language. */
  "aria-label"?: string;
  className?: string;
}

const LIVE_M = { l: 46, t: 8, r: 12, b: 22 };

// ioiti-ui: the units of the interface's language (its catalogue's `format`: "min", "s").
interface Units {
  minutes: string;
  seconds: string;
}

// ioiti-ui: lengths of time in words, minutes from two of them ("15 min", "7.5 min", "40 s"): the axis of a window of
// fifteen minutes read "−900s". In the interface's locale and language: its numbers (`number`), its units.
function spanText(seconds: number, units: Units, number: (n: number) => string): string {
  return seconds >= 120 ? `${number(Number((seconds / 60).toFixed(1)))} ${units.minutes}` : `${number(seconds)} ${units.seconds}`;
}

// ioiti-ui: in the interface's locale and language too, its seconds rounded by toFixed before its locale writes them
// to a tenth (`tenth`: Intl would round 29.65 up).
function agoText(seconds: number, units: Units, tenth: (n: number) => string): string {
  if (seconds < 60) return `${tenth(Number(seconds.toFixed(1)))} ${units.seconds}`;
  const minutes = Math.floor(seconds / 60);
  return `${minutes} ${units.minutes} ${String(Math.round(seconds % 60)).padStart(2, "0")} ${units.seconds}`;
}

export function LiveLineChart({
  source,
  initial,
  intervalMs = 1000,
  windowSeconds = 60,
  // ioiti-ui: taller in a panel made large (useRoomyHeight).
  height: ownHeight = 220,
  // ioiti-ui: the design's series colour, which the pages always gave it (EasyUI's was an indigo).
  color = "var(--chart-series)",
  unit = "",
  formatValue: givenFormatValue,
  formatTick: givenFormatTick,
  formatChange,
  initialPoints,
  domain,
  showReadout = true,
  animate,
  stale: givenStale,
  // ioiti-ui: its name as ARIA writes it, where EasyUI's said `ariaLabel`.
  "aria-label": name,
  className = "",
}: LiveLineChartProps) {
  const reduce = useReducedMotionConfig();
  const height = useRoomyHeight(ownHeight);
  // ioiti-ui: the numbers, percentages, units and words in the interface's locale and language, where the application
  // gives none of its own.
  const chartFormat = useChartFormat();
  const formatValue = givenFormatValue ?? chartFormat.format;
  const formatTick = givenFormatTick ?? chartFormat.tick;
  const pctText = chartFormat.percent;
  const { formatNumber } = useFormat();
  const messages = useMessages();
  const words = messages.chart;
  const span = (seconds: number) => spanText(seconds, messages.format, chartFormat.format);
  const uid = useId().replace(/:/g, "");
  const [rootRef, width] = useElementWidth<HTMLDivElement>(640);
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const lineEl = useRef<SVGPathElement>(null);
  const areaEl = useRef<SVGPathElement>(null);
  const headEl = useRef<SVGCircleElement>(null);
  const haloEl = useRef<SVGCircleElement>(null);
  // ioiti-ui: the two, hidden until the line they are the head of is drawn: without a place, they stood at the corner.
  const headOf = useRef<SVGGElement>(null);
  const crossLine = useRef<SVGLineElement>(null);
  const crossDot = useRef<SVGCircleElement>(null);
  const tickEls = useRef<(SVGTextElement | null)[]>([]);
  // ioiti-ui: the zero line, drawn while zero is in view (a profit on one side, a loss on the other).
  const zeroEl = useRef<SVGLineElement>(null);

  const buf = useRef<TimestampedPoint[]>([]);
  const size = useRef({ w: width, h: height });
  const live = useRef({ delay: intervalMs, win: windowSeconds * 1000, domain, reduce: !!reduce, fmt: formatValue });
  const flags = useRef({ paused: false, hoverX: null as number | null, dirty: true });
  const fmtTick = useRef(formatTick);
  fmtTick.current = formatTick;

  const known = initialPoints?.length ? initialPoints.map((p) => p.v) : initial;
  const [latest, setLatest] = useState<number | null>(known?.length ? known[known.length - 1] : null);
  const [first, setFirst] = useState<number | null>(known?.length ? known[0] : null);
  // ioiti-ui: how many values came, for the dot that beats at each.
  const [received, setReceived] = useState(0);
  const [manualPause, setManualPause] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [scrub, setScrub] = useState<{ x: number; y: number; v: number; ago: number } | null>(null);
  const paused = manualPause || hovering;
  const { beating, onAnimationEnd } = useBeat(received, paused);
  const { stale, says } = useStale(givenStale);
  const moves = useMoves(animate);

  useDismissOutside(wrapRef, hovering, useCallback(() => {
    flags.current.hoverX = null;
    setHovering(false);
    setScrub(null);
  }, []));

  // keep the animation loop's view of props / state fresh without restarting it
  useEffect(() => {
    live.current = { delay: reduce ? 0 : intervalMs, win: windowSeconds * 1000, domain, reduce: !!reduce, fmt: formatValue };
    size.current = { w: width, h: height };
    flags.current.paused = paused;
    flags.current.dirty = true;
  }, [intervalMs, windowSeconds, domain, reduce, formatValue, width, height, paused]);

  const push = useCallback((value: number, time?: number) => {
    if (!Number.isFinite(value)) return;
    const b = buf.current;
    let t = time ?? Date.now();
    if (b.length && t <= b[b.length - 1].t) t = b[b.length - 1].t + 1;
    b.push({ t, v: value });
    if (b.length > 6000) b.splice(0, b.length - 6000);
    flags.current.dirty = true;
    setLatest(value);
    setFirst((f) => f ?? value);
    setReceived((count) => count + 1);
  }, []);

  // seed history + subscribe to the feed
  useEffect(() => {
    if (initialPoints?.length) {
      buf.current = initialPoints.map((p) => ({ t: p.t, v: p.v }));
      flags.current.dirty = true;
    } else if (initial?.length) {
      const end = Date.now();
      buf.current = initial.map((v, i) => ({ t: end - (initial.length - 1 - i) * intervalMs, v }));
      flags.current.dirty = true;
    }
    const stop = source?.(push);
    return () => {
      if (typeof stop === "function") stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // the render loop: draws straight into the DOM (no React re-renders at 60 fps)
  useEffect(() => {
    let raf = 0;
    let last = 0;
    let dc = Date.now() - live.current.delay; // the moment currently on screen
    let visible = true;
    let lastLabels = 0;
    let lastScrub = "";
    const dom = { lo: 0, hi: 1, init: false };

    const geom = () => {
      const { w, h } = size.current;
      return { l: LIVE_M.l, t: LIVE_M.t, iw: Math.max(10, w - LIVE_M.l - LIVE_M.r), ih: Math.max(10, h - LIVE_M.t - LIVE_M.b) };
    };

    const draw = (dt: number, now: number) => {
      const b = buf.current;
      const { win, domain: fixed } = live.current;
      const g = geom();
      // ioiti-ui: a scale given (`domain`) is said from the first frame, the y labels with it: the chart waited for two
      // readings, an empty frame without a figure until then.
      if (b.length < 2 && fixed && !dom.init) {
        [dom.lo, dom.hi] = fixed;
        for (let i = 0; i < 3; i++) {
          const el = tickEls.current[i];
          if (el) el.textContent = fmtTick.current(dom.hi - ((dom.hi - dom.lo) * i) / 2);
        }
      }
      if (b.length < 2 || !lineEl.current || !areaEl.current) return;

      // y-range eases toward what's on screen
      let lo: number, hi: number;
      if (fixed) {
        [lo, hi] = fixed;
        dom.lo = lo; dom.hi = hi; dom.init = true;
      } else {
        const ext = visibleExtent(b, dc, win);
        const pad = (ext.max - ext.min) * 0.16 || Math.max(1, Math.abs(ext.max) * 0.05);
        lo = ext.min - pad;
        hi = ext.max + pad;
        if (!dom.init) { dom.lo = lo; dom.hi = hi; dom.init = true; }
        else {
          const k = live.current.reduce ? 1 : 1 - Math.exp((-dt / 1000) * 5);
          dom.lo += (lo - dom.lo) * k;
          dom.hi += (hi - dom.hi) * k;
        }
      }

      const f = buildFrame(b, dc, win, dom, g);
      if (zeroEl.current) {
        const inView = dom.lo < 0 && dom.hi > 0;
        const zy = g.t + g.ih - ((0 - dom.lo) / (dom.hi - dom.lo || 1)) * g.ih;
        zeroEl.current.setAttribute("y1", String(zy));
        zeroEl.current.setAttribute("y2", String(zy));
        zeroEl.current.style.opacity = inView ? "1" : "0";
      }
      lineEl.current.setAttribute("d", f.line);
      areaEl.current.setAttribute("d", f.area);
      if (f.head && headEl.current && haloEl.current) {
        headEl.current.setAttribute("cx", String(f.head.x));
        headEl.current.setAttribute("cy", String(f.head.y));
        haloEl.current.setAttribute("cx", String(f.head.x));
        haloEl.current.setAttribute("cy", String(f.head.y));
        headOf.current?.removeAttribute("visibility");
      }

      // y-axis labels (updated ~5×/s so the numbers stay readable while the range eases)
      if (now - lastLabels > 200 || flags.current.dirty) {
        lastLabels = now;
        for (let i = 0; i < 3; i++) {
          const el = tickEls.current[i];
          if (el) el.textContent = fmtTick.current(dom.hi - ((dom.hi - dom.lo) * i) / 2);
        }
      }

      // scrubbing (hover / touch): crosshair follows the pointer on the frozen frame
      const hx = flags.current.hoverX;
      if (hx !== null && crossLine.current && crossDot.current) {
        const x = clamp(hx, g.l, g.l + g.iw);
        const t = f.tStart + ((x - g.l) / g.iw) * win;
        const v = valueAt(b, t);
        if (v !== null) {
          const y = g.t + g.ih - ((v - dom.lo) / (dom.hi - dom.lo || 1)) * g.ih;
          crossLine.current.setAttribute("x1", String(x));
          crossLine.current.setAttribute("x2", String(x));
          crossDot.current.setAttribute("cx", String(x));
          crossDot.current.setAttribute("cy", String(y));
          const ago = Math.max(0, (dc - t) / 1000);
          const key = `${Math.round(x)}|${v.toFixed(2)}|${ago.toFixed(1)}`;
          if (key !== lastScrub) {
            lastScrub = key;
            setScrub({ x, y, v, ago });
          }
        }
      }
    };

    let lastDrawn = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      // ioiti-ui: a frame when the line has moved half a pixel, or something changed: a window of fifteen minutes
      // scrolls less than a pixel a second, and EasyUI's 60 frames a second kept a phone busy for nothing.
      const pace = live.current.win / Math.max(10, size.current.w - LIVE_M.l - LIVE_M.r) / 2;
      if (!flags.current.dirty && flags.current.hoverX === null && now - lastDrawn < pace) return;
      lastDrawn = now;
      // ioiti-ui: a step as long as the pace (EasyUI capped it at 100 ms, which a paced line could never catch up with).
      const dt = Math.min(now - last, Math.max(100, pace + 50));
      last = now;
      const b = buf.current;
      const { delay, win, reduce: rm } = live.current;
      const f = flags.current;
      if (rm) {
        if (!f.dirty) return;
        if (!f.paused && b.length) dc = b[b.length - 1].t;
      } else if (!f.paused) {
        const target = Date.now() - delay;
        // resume smoothly: run slightly faster until we've caught up with live
        dc += dt * (1 + clamp((target - dc) / 2000, 0, 1.5));
        if (dc > target) dc = target;
        if (target - dc > win) dc = target;
      }
      // forget what has scrolled far out of view
      const keep = dc - win - 5000;
      while (b.length > 2 && b[1].t < keep) b.shift();
      draw(dt, now);
      f.dirty = false;
    };

    const shouldRun = () => visible && !document.hidden;
    const start = () => {
      if (raf || !shouldRun()) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const sync = () => (shouldRun() ? start() : stop());

    // ioiti-ui: drawn all the time where there is no IntersectionObserver (the tests' jsdom).
    const io =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([e]) => {
            visible = e.isIntersecting;
            sync();
          });
    if (io && wrapRef.current) io.observe(wrapRef.current);
    document.addEventListener("visibilitychange", sync);
    start();
    return () => {
      stop();
      io?.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  /* pointer: hovering pauses the stream and lets you scrub it */
  const pointer = (e: React.PointerEvent<SVGRectElement>) => {
    const box = svgRef.current?.getBoundingClientRect();
    if (!box) return;
    flags.current.hoverX = e.clientX - box.left;
    flags.current.paused = true;
    flags.current.dirty = true;
    setHovering(true);
  };
  const leave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    flags.current.hoverX = null;
    flags.current.dirty = true;
    setHovering(false);
    setScrub(null);
  };

  const g = { l: LIVE_M.l, t: LIVE_M.t, iw: Math.max(10, width - LIVE_M.l - LIVE_M.r), ih: Math.max(10, height - LIVE_M.t - LIVE_M.b) };
  const delta = latest !== null && first !== null && first !== 0 ? ((latest - first) / Math.abs(first)) * 100 : null;
  const winS = windowSeconds;
  // ioiti-ui: the change since the window's start, in the caller's words.
  const windowStart = buf.current.length ? valueAt(buf.current, Date.now() - live.current.delay - windowSeconds * 1000) : null;
  const change = formatChange && latest !== null && windowStart !== null ? latest - windowStart : null;

  return (
    // ioiti-ui: as wide as its container, never as what it drew (contain-inline-size, see useElementWidth).
    <div ref={rootRef} className={cx("w-full contain-inline-size", className)}>
      {showReadout && (
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <p className={cx("text-[28px] font-semibold leading-none tracking-[-0.035em] tabular-nums sm:text-[32px]", stale ? muted : "text-foreground")}>
              {/* ioiti-ui: the digits that changed move, where it is asked again and again. */}
              <MovesContext value={moves}>
                <MovingFigure>{latest === null ? "—" : formatValue(latest)}</MovingFigure>
              </MovesContext>
              {unit && <span className={`ml-1.5 text-sm font-normal tracking-normal ${muted}`}>{unit}</span>}
              {/* ioiti-ui: said old, as the other figures are, where what sends it stopped. */}
              {says && latest !== null && <span className="sr-only"> ({messages.status.stale})</span>}
            </p>
            {/* ioiti-ui: the status colours of theme.css, which hold 4.5:1 as text (emerald-500 and rose-500 did not, on white). */}
            {formatChange ? (
              change !== null && (
                <p className={`mt-1.5 text-xs tabular-nums ${muted}`}>
                  <span className={stale ? undefined : change > 0 ? "text-positive" : change < 0 ? "text-negative" : undefined}>
                    {change > 0 ? "▲" : change < 0 ? "▼" : ""} {formatChange(change)}
                  </span>{" "}
                  {/* ioiti-ui: the interface's language. */}
                  {words.liveWindow(span(winS))}
                </p>
              )
            ) : (
              delta !== null && (
                <p className={`mt-1.5 text-xs tabular-nums ${muted}`}>
                  <span className={stale ? undefined : delta >= 0 ? "text-positive" : "text-negative"}>
                    {delta >= 0 ? "▲" : "▼"} {pctText(Math.abs(delta))}
                  </span>{" "}
                  {words.liveWindow(span(winS))}
                </p>
              )
            )}
          </div>
          <button
            type="button"
            onClick={() => setManualPause((p) => !p)}
            aria-pressed={manualPause}
            // ioiti-ui: in the interface's language, as what the button says.
            aria-label={manualPause ? words.resumeLive : stale && !paused ? words.pauseWaiting : words.pauseLive}
            // ioiti-ui: the global focus ring (EasyUI's `focus` hid it behind its own).
            className={`inline-flex h-8 items-center gap-2 rounded-full bg-foreground/5 pl-3 pr-3.5 text-sm font-medium text-text-secondary duration-150 [@media(hover:hover)]:hover:bg-foreground/10 ${PRESSABLE}`}
          >
            {/* ioiti-ui: it beats once as a value comes, where EasyUI's pulsed for ever, whether or not one did. */}
            <LiveDot beat={received} still={paused} className={paused ? "text-warning" : stale ? muted : "text-positive"} />
            {/* ioiti-ui: "Live" is said of values that come. */}
            {paused ? words.paused : stale ? words.waiting : words.live}
          </button>
        </div>
      )}

      <div ref={wrapRef} className="relative" style={{ height }}>
        <svg
          ref={svgRef}
          width={width}
          height={height}
          role="img"
          // ioiti-ui: in the interface's language.
          aria-label={name ?? words.liveChartName({ span: span(winS), value: latest === null ? undefined : formatValue(latest), unit })}
          className="block touch-pan-y overflow-visible"
        >
          <defs>
            <linearGradient id={`${uid}-a`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity="0.26" />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </linearGradient>
            <clipPath id={`${uid}-c`}>
              <rect x={g.l} y={0} width={g.iw + LIVE_M.r} height={height} />
            </clipPath>
          </defs>

          {[0, 1, 2].map((i) => {
            const gy = g.t + (g.ih / 2) * i;
            return (
              <g key={i}>
                <line x1={g.l} x2={width - LIVE_M.r} y1={gy} y2={gy} stroke={GRID_COLOUR} />
                <text
                  ref={(el) => {
                    tickEls.current[i] = el;
                  }}
                  x={g.l - 8}
                  y={gy}
                  textAnchor="end"
                  dominantBaseline="middle"
                  className="fill-muted-foreground text-[11px] tabular-nums"
                />
              </g>
            );
          })}
          {[0, 0.5, 1].map((p, i) => (
            <text
              key={i}
              x={g.l + g.iw * p}
              y={height - 6}
              textAnchor={i === 0 ? "start" : i === 2 ? "end" : "middle"}
              className="fill-muted-foreground text-[11px] tabular-nums"
            >
              {/* ioiti-ui: the interface's language. */}
              {i === 2 ? words.now : words.beforeNow(span(Math.round(winS * (1 - p))))}
            </text>
          ))}

          <line ref={zeroEl} x1={g.l} x2={width - LIVE_M.r} stroke={AXIS_COLOUR} strokeWidth={1} style={{ opacity: 0 }} />

          <g clipPath={`url(#${uid}-c)`}>
            <path ref={areaEl} fill={`url(#${uid}-a)`} />
            <path ref={lineEl} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          </g>

          {/* head of the line */}
          <g ref={headOf} visibility="hidden">
            <circle
              ref={haloEl}
              r={4}
              fill={color}
              // ioiti-ui: a ring leaves the head once as a value comes (EasyUI's never stopped); kept there, for the loop
              // that draws the line places it with the head.
              className={cx("origin-center opacity-0 [transform-box:fill-box]", beating && "motion-safe:animate-beat")}
              onAnimationEnd={onAnimationEnd}
            />
            <circle ref={headEl} r={4} fill={color} className="stroke-surface" strokeWidth={2} />
          </g>

          {/* scrubber */}
          <g className="transition-opacity" style={{ opacity: hovering ? 1 : 0 }} pointerEvents="none">
            <line ref={crossLine} y1={g.t} y2={g.t + g.ih} strokeDasharray="2 3" stroke={AXIS_COLOUR} />
            <circle ref={crossDot} r={5} fill={color} className="stroke-surface" strokeWidth={2} />
          </g>

          <rect
            x={g.l}
            y={g.t}
            width={g.iw}
            height={g.ih}
            fill="transparent"
            onPointerMove={pointer}
            onPointerDown={pointer}
            onPointerLeave={leave}
          />
        </svg>

        <Tooltip pos={scrub && hovering ? { x: scrub.x, y: scrub.y } : null} boundsWidth={width}>
          {scrub && (
            <>
              <p className="font-medium tabular-nums text-foreground">
                {formatValue(scrub.v)}
                {unit && <span className="ml-1 font-normal text-muted-foreground">{unit}</span>}
              </p>
              {/* ioiti-ui: the interface's language (its catalogue's `format.past`: "4.5 s ago"). */}
              <p className="mt-0.5 tabular-nums text-muted-foreground">
                {scrub.ago < 0.5 ? words.now : messages.format.past(agoText(scrub.ago, messages.format, (n) => formatNumber(n, 1)))}
              </p>
            </>
          )}
        </Tooltip>
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {/* ioiti-ui: the interface's language. */}
        {paused ? words.livePausedStatus : ""}
      </p>
    </div>
  );
}
