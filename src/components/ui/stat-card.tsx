"use client";

import React, {
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotionConfig,
  useSpring,
  useTransform,
  type SpringOptions,
} from "framer-motion";
import {
  clamp,
  cx,
  // ioiti-ui: a point read only while the trend has it; the numbers and percentages in the interface's locale.
  useActivePlace,
  useChartFormat,
  useDismissOutside,
  useElementWidth,
} from "../../lib/chart-primitives.js";
import { AXIS_COLOUR } from "../../lib/chart-colours.js";
// ioiti-ui: the line glides on as a point comes.
import { areaOf, curveOf, endInSight, sameFrame, scaleOver, trendFrame, trendGlide, type TrendFrame } from "../../lib/chart-frame.js";
import { useGlide } from "../../lib/glide.js";
import { motionTransitions } from "../../lib/motion-tokens.js";
import { SECTION, TONE_SOFT } from "../../lib/recipes.js";
import { useBeat } from "../../lib/beat.js";
import { useStale } from "../freshness-context.js";
// ioiti-ui: the words in the interface's language.
import { useMessages } from "../locale-context.js";

/* -------------------------------------------------------------------------- */
/*  StatCard / StatGrid                                                       */
/*                                                                            */
/*  KPI tiles with a count-up value, a delta pill, and a scrubable sparkline. */
/*  Hand-written SVG · light and dark · measures its own container.            */
/* -------------------------------------------------------------------------- */

export interface StatCardProps {
  label: string;
  /** The headline number (usually the latest point of `trend`) */
  value: number;
  /** Points for the sparkline, oldest → newest */
  trend: number[];
  /** Names for each trend point, shown while scrubbing (e.g. "Oct 12") */
  trendLabels?: string[];
  /** Previous-period value → the delta is computed from it */
  previous?: number;
  /** …or give the delta in percent directly */
  delta?: number;
  /** Which direction is good news. Use "down" for churn, latency, costs */
  goodWhen?: "up" | "down";
  /**
   * Text under the number, e.g. "vs last 30 days" (ioiti-ui: by default "vs previous period", in the interface's
   * language)
   */
  period?: string;
  /** ioiti-ui: the figure and the line's points: as the interface's locale writes them by default ("1,234.5"). */
  format?: (n: number) => string;
  /** ioiti-ui: a class for the headline by the value shown (a profit green, a loss red), the scrubbed point's too. */
  toneOf?: (n: number) => string | undefined;
  color?: string;
  /** ioiti-ui: the figure counted up and the line drawn in when they first show, then gliding on as a point comes. */
  animated?: boolean;
  /**
   * ioiti-ui: the figure is old: what sends it stopped. It is muted, its change with it, and a screen reader hears that it
   * is stale. By itself in a `QueryState` that says how often it asks (`every`).
   */
  stale?: boolean;
  className?: string;
}

// ioiti-ui: secondary text at 4.5:1 in both themes (neutral-500 is 4.0:1 on the dark card).
const MUTED = "text-muted-foreground";
// ioiti-ui: the scrubber follows the pointer as what floats moves (springSnappy).
const FOLLOW = motionTransitions.springSnappy as SpringOptions;

export function StatCard({
  label,
  value,
  trend,
  trendLabels,
  previous,
  delta,
  goodWhen = "up",
  period: givenPeriod,
  format: givenFormat,
  toneOf,
  // ioiti-ui: the design's series colour, which the pages always gave it (EasyUI's was an indigo).
  color = "var(--chart-series)",
  animated = true,
  stale: givenStale,
  className = "",
}: StatCardProps) {
  const { stale, says } = useStale(givenStale);
  const reduce = useReducedMotionConfig();
  const anim = animated && !reduce;
  // ioiti-ui: the numbers, percentages and words in the interface's locale and language, where the application gives
  // none of its own.
  const chartFormat = useChartFormat();
  const messages = useMessages();
  const words = messages.chart;
  const format = givenFormat ?? chartFormat.format;
  const period = givenPeriod ?? words.previousPeriod;
  const pctText = chartFormat.percent;
  const uid = useId().replace(/:/g, "");
  const [boxRef, width] = useElementWidth<HTMLDivElement>(220);
  const svgRef = useRef<SVGSVGElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const n = trend.length;
  const [active, setActive] = useActivePlace(n);
  useDismissOutside(cardRef, active !== null, useCallback(() => setActive(null), [setActive]));

  const H = 52, padX = 0, padT = 8, padB = 6;
  const min = n ? Math.min(...trend) : 0;
  const span = (n ? Math.max(...trend) : 1) - min || 1;
  const stepX = n > 1 ? (width - padX * 2) / (n - 1) : 0;
  const pts = trend.map((v, i) => [padX + i * stepX, padT + (1 - (v - min) / span) * (H - padT - padB)] as [number, number]);
  // ioiti-ui: the same points for the line, which glides on from where it was as another comes, its end marked on the way.
  const room = H - padT - padB;
  const plot = { x: (place: number) => padX + place * (width - padX * 2), y: (place: number) => padT + place * room };
  const drawing = n > 1 ? trendFrame(trend, scaleOver(min + span, min), 1 + padB / room) : null;
  const drawn = useGlide(drawing, { same: sameFrame, between: trendGlide, still: !anim });
  const end = (at: TrendFrame) => {
    const last = endInSight(at, "trend");
    return { cx: plot.x(last.x), cy: plot.y(last.y) };
  };

  const pct =
    delta ??
    (previous !== undefined && previous !== 0
      ? ((value - previous) / Math.abs(previous)) * 100
      : n > 1 && trend[0] !== 0
        ? ((trend[n - 1] - trend[0]) / Math.abs(trend[0])) * 100
        : 0);
  const change = Math.round(pct * 10) / 10;
  // ioiti-ui: a change only when the caller gives what it is from: EasyUI worked one out from the line's two ends,
  // which means nothing for a profit (it changes sign).
  const hasDelta = delta !== undefined || previous !== undefined;
  const good = change === 0 ? null : goodWhen === "up" ? change > 0 : change < 0;

  /* number: counts up on mount, follows the scrubber afterwards */
  const fmt = useRef(format);
  fmt.current = format;
  const shown = useMotionValue(anim ? 0 : value);
  const text = useTransform(shown, (v) => fmt.current(v));
  const mounted = useRef(false);
  useEffect(() => {
    const target = active === null ? value : trend[active];
    const intro = !mounted.current;
    mounted.current = true;
    const c = animate(
      shown,
      target,
      // ioiti-ui: there in the house's time (EasyUI's counted for 1.1 s).
      reduce ? { duration: 0 } : intro ? motionTransitions.easeSoft : motionTransitions.easeFast,
    );
    return () => c.stop();
  }, [active, value, trend, shown, reduce]);

  /* scrub cursor */
  const curX = useSpring(0, FOLLOW);
  const curY = useSpring(0, FOLLOW);
  const seen = useRef(false);
  // ioiti-ui: it follows the point as new data moves it.
  const [px, py] = active === null ? [null, null] : pts[active];
  useEffect(() => {
    if (px === null || py === null) {
      seen.current = false;
      return;
    }
    // ioiti-ui: where motion is reduced, it is there at once.
    if (!seen.current || reduce) {
      curX.jump(px);
      curY.jump(py);
      seen.current = true;
    } else {
      curX.set(px);
      curY.set(py);
    }
  }, [px, py, curX, curY, reduce]);

  const move = (e: React.PointerEvent) => {
    if (n < 2 || !svgRef.current) return;
    const box = svgRef.current.getBoundingClientRect();
    setActive(clamp(Math.round((e.clientX - box.left - padX) / stepX), 0, n - 1));
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") setActive((a) => clamp((a ?? n - 2) + 1, 0, n - 1));
    else if (e.key === "ArrowLeft") setActive((a) => clamp((a ?? n) - 1, 0, n - 1));
    // ioiti-ui: nothing read, it is left to what is around the chart (a dialog, a panel made large).
    else if (e.key === "Escape" && active !== null) setActive(null);
    else return;
    e.preventDefault();
  };

  // ioiti-ui: a point without a name of its own named in the interface's language, here and below.
  const pointName = (i: number) => trendLabels?.[i] ?? words.trendPoint(i + 1);
  const sub = active === null ? period : pointName(active);
  const tone = stale ? MUTED : toneOf?.(active === null ? value : trend[active]);
  const name = hasDelta
    ? words.statCardName({
        name: label,
        value: format(value),
        direction: change > 0 ? "up" : change < 0 ? "down" : "flat",
        change: pctText(Math.abs(change)),
      })
    : words.namedValue({ name: label, value: format(value) });
  // ioiti-ui: its latest point beats once as another comes (EasyUI's pulsed for ever, whether or not one did).
  const { beating, onAnimationEnd } = useBeat(n > 0 ? `${n}:${trend[n - 1]}` : null, !anim);

  return (
    <div
      ref={cardRef}
      tabIndex={0}
      role="group"
      // ioiti-ui: in the interface's language.
      aria-label={says ? `${name} (${messages.status.stale})` : name}
      onPointerMove={move}
      onPointerDown={move}
      onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
      onKeyDown={onKey}
      onBlur={() => setActive(null)}
      // ioiti-ui: the look of the other tiles (KpiTile), which it sits among: their border, surface, padding
      // and type sizes, and the global focus ring (EasyUI's card was white, ringed and shadowed); glass under
      // the glass material, as they are; under an ink material, their outline, die-cut edge and relief (ink.css).
      className={`group relative flex min-h-[7.5rem] min-w-0 select-none flex-col overflow-hidden ${SECTION} inked:border-(color:--ink-line) inked:shadow-(--ink-tile-shadow) pt-4 text-text-secondary sm:pt-5 ${className}`}
    >
      <div className="flex items-start justify-between gap-3 px-4 sm:px-5">
        <p className={`truncate text-xs ${MUTED}`}>{label}</p>
        {hasDelta && (
          <span
            className={cx(
              "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums transition-colors duration-300",
              // ioiti-ui: the status colours of theme.css, 4.5:1 as text (emerald-600 on its pale pill was 3.6:1).
              (good === null || stale) && TONE_SOFT.neutral,
              good === true && !stale && TONE_SOFT.positive,
              good === false && !stale && TONE_SOFT.negative,
            )}
          >
            {change !== 0 && (
              <svg viewBox="0 0 10 10" className={cx("size-2", change < 0 && "rotate-180")} fill="currentColor" aria-hidden>
                <path d="M5 1.5 9 7.5H1Z" />
              </svg>
            )}
            {pctText(Math.abs(change))}
          </span>
        )}
      </div>

      <p className={cx("mt-2 px-4 text-xl font-semibold tracking-tight tabular-nums transition-colors duration-300 sm:px-5 sm:text-2xl", tone ?? "text-foreground")}>
        <motion.span>{text}</motion.span>
      </p>
      <p className={`mt-1 truncate px-4 text-xs sm:px-5 ${MUTED}`}>{sub}</p>

      {/* ioiti-ui: as wide as the card, never as the line it drew (contain-inline-size, see useElementWidth). */}
      <div ref={boxRef} className="mt-auto pt-3 contain-inline-size" style={{ height: H + 12 }}>
        {n > 1 && (
          <svg
            ref={svgRef}
            width={width}
            height={H}
            role="img"
            // ioiti-ui: in the interface's language.
            aria-label={words.trendName({ name: label, first: format(trend[0]), last: format(trend[n - 1]) })}
            className="block overflow-visible"
          >
            <defs>
              <linearGradient id={`${uid}-g`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={color} stopOpacity="0.28" />
                <stop offset="1" stopColor={color} stopOpacity="0" />
              </linearGradient>
            </defs>
            <motion.path
              {...drawn("area", (at) => ({ d: areaOf(at.lines.trend[0], at, plot) }))}
              fill={`url(#${uid}-g)`}
              initial={anim ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              transition={motionTransitions.easeSoft}
            />
            <motion.path
              {...drawn("line", (at) => ({ d: curveOf(at.lines.trend[0], at, plot) }))}
              fill="none"
              stroke={color}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={anim ? { pathLength: 0 } : false}
              animate={{ pathLength: 1 }}
              transition={motionTransitions.easeSoft}
            />
            {/* latest point */}
            <g className="transition-opacity" style={{ opacity: active === null ? 1 : 0 }}>
              {beating && (
                <circle
                  data-beat=""
                  {...drawn("beat", end)}
                  r={3.5}
                  fill={color}
                  className="origin-center opacity-0 [transform-box:fill-box] motion-safe:animate-beat"
                  onAnimationEnd={onAnimationEnd}
                />
              )}
              <circle {...drawn("end", end)} r={3.5} fill={color} />
            </g>
            {/* scrubber */}
            <motion.g initial={false} animate={{ opacity: active === null ? 0 : 1 }} transition={motionTransitions.easeFast}>
              <motion.line y1={0} y2={H} x1={curX} x2={curX} stroke={AXIS_COLOUR} strokeDasharray="2 3" />
              <motion.circle cx={curX} cy={curY} r={4.5} fill={color} className="stroke-surface" strokeWidth={2} />
            </motion.g>
          </svg>
        )}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {active !== null ? words.namedValue({ name: pointName(active), value: format(trend[active]) }) : ""}
      </p>
    </div>
  );
}

// ioiti-ui: its props named, as every component's (exported from src/index.ts).
/** The props of `StatGrid`. */
export interface StatGridProps {
  /** The cards: StatCard's. */
  children: ReactNode;
  className?: string;
}

export function StatGrid({ children, className = "" }: StatGridProps) {
  return (
    <div
      className={`grid gap-3 sm:gap-4 ${className}`}
      style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 210px), 1fr))" }}
    >
      {children}
    </div>
  );
}
