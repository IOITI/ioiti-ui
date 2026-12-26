"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
// ioiti-ui: reduced motion as IoitiProvider says it too (useReducedMotionConfig), not the system's alone.
import { AnimatePresence, motion, useReducedMotionConfig } from "framer-motion";
import { ArrowUpRight, Check, ChevronDown, CircleAlert, Copy, RotateCcw, ThumbsDown, ThumbsUp, Wrench } from "lucide-react";
import { useChanged } from "../../lib/changed.js";
import { motionEntrances } from "../../lib/motion-recipes.js";
import { timing } from "../../lib/motion-timing.js";
import { motionTransitions } from "../../lib/motion-tokens.js";
import { useNow } from "../../lib/now.js";
import { CHEVRON, FADES_IN, PRESSABLE, SECTION } from "../../lib/recipes.js";
import { useFadingEdges } from "../../lib/fading-edges.js";
import { useScrollRegion } from "../../lib/scroll-region.js";
import { cn, copyToClipboard } from "../../lib/utils.js";
import { CodeBlock } from "../CodeBlock.js";
import { CrossFade } from "../CrossFade.js";
import { Hint } from "../Hint.js";
import { useLinkComponent } from "../link-context.js";
// ioiti-ui: its words in the provider's language (useMessages), its numbers in its locale (useFormat).
import { useFormat, useMessages } from "../locale-context.js";
import { Unfold } from "../Unfold.js";
import type { CodeLanguage } from "../../lib/highlight.js";

/* -------------------------------------------------------------------------- */
/*  AIResponse — a streaming-ready AI message: markdown, code, sources, tools, */
/*  actions. One file · deps: react 19, framer-motion, tailwindcss.            */
/*  ioiti-ui: on the design's tokens and its code block, links through the    */
/*  application's, hints in place of titles.                                   */
/*                                                                             */
/*  SECURITY: model output is untrusted. Every link (markdown links AND       */
/*  source URLs) goes through safeHref(): only http, https and mailto (and     */
/*  same-site relative paths) are ever rendered as links. javascript:, data:,  */
/*  vbscript:, file:, blob:, obfuscated variants (java\tscript:) and URLs with */
/*  embedded credentials are blocked and shown as plain text.                  */
/* -------------------------------------------------------------------------- */

/* ========================================================================== */
/*  Security                                                                  */
/* ========================================================================== */

const ALLOWED_PROTOCOLS = ["http:", "https:", "mailto:"];
const RELATIVE_BASE = "https://relative.invalid";

/**
 * Returns a safe href, or null if the URL must not become a link.
 * Uses the same URL parser the browser uses, so obfuscation tricks
 * (case, tabs/newlines, leading spaces, backslashes) can't slip through.
 */
export function safeHref(raw: string | null | undefined, allowed: string[] = ALLOWED_PROTOCOLS): string | null {
  if (!raw) return null;
  const value = raw.trim();
  // eslint-disable-next-line no-control-regex
  if (!value || /[\u0000-\u001f\u007f]/.test(value)) return null;

  let url: URL;
  try {
    url = new URL(value, RELATIVE_BASE);
  } catch {
    return null;
  }

  // Relative reference: "/docs", "./x", "#section", "?q=1"
  if (url.origin === RELATIVE_BASE) return value;

  if (!allowed.includes(url.protocol)) return null;
  if (url.username || url.password) return null; // https://trusted.com@evil.com tricks
  return url.href; // normalized, never the raw string
}

// ioiti-ui: a mail address said in the provider's language ("email"), given by the component that draws it.
function hostOf(href: string, email: string): string {
  try {
    const u = new URL(href, RELATIVE_BASE);
    if (u.origin === RELATIVE_BASE) return "";
    if (u.protocol === "mailto:") return email;
    return u.hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

const isExternal = (href: string) => {
  try {
    return new URL(href, RELATIVE_BASE).origin !== RELATIVE_BASE;
  } catch {
    return false;
  }
};

/* ========================================================================== */
/*  Types + context                                                           */
/* ========================================================================== */

export type AIResponseStatus = "idle" | "generating" | "streaming" | "complete" | "error" | "cancelled";

export interface AIResponseSource {
  id: string | number;
  title: string;
  url?: string;
  snippet?: string;
  sourceType?: "doc" | "github" | "web" | "api" | string;
}

export interface AIResponseContextValue {
  content: string;
  status: AIResponseStatus;
  modelName?: string;
  sources: AIResponseSource[];
  copied: boolean;
  copyContent: () => void;
  onRegenerate?: () => void;
  onFeedback?: (type: "like" | "dislike") => void;
  feedback?: "like" | "dislike" | null;
  // ioiti-ui: the accent's colour comes from the look (accents.css), not from a prop: accentColor is gone.
  /** ioiti-ui: what it is doing while nothing of its answer is written, said in place of a skeleton. */
  thinking?: AIResponseThinkingProps;
}

/** ioiti-ui: what an assistant is doing while nothing of its answer is written. */
export interface AIResponseThinkingProps {
  /** What it does now, under a shimmer ("Thinking", "Waiting for 3 runs"): the one part read out as it changes. */
  label: string;
  /** What it is about, shown one after the other under the label, round and round. */
  lines?: string[];
  /** When it began: the time it has taken is said beside the label. */
  since?: string | number | Date;
  /** Seconds each line is shown. */
  interval?: number;
  className?: string;
}

const AIResponseContext = createContext<AIResponseContextValue | null>(null);

export function useAIResponseContext() {
  const ctx = useContext(AIResponseContext);
  if (!ctx) throw new Error("AIResponse compound components must be used within <AIResponse>");
  return ctx;
}

/* ========================================================================== */
/*  Small utilities                                                           */
/* ========================================================================== */

// ioiti-ui: the design's curves (motion-tokens.ts) in place of EasyUI's own.
const EASE_OUT = motionTransitions.easeSoft;
// ioiti-ui: cn (tailwind-merge), as the other copies, so that an accent's class after a base one wins.
const cx = cn;

function useCopy() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = useCallback(async (text: string) => {
    // ioiti-ui: the package's copyToClipboard in place of a copy of it.
    if (await copyToClipboard(text)) {
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    }
  }, []);
  return { copied, copy };
}

// ioiti-ui: lucide's icons at their own stroke, at the sizes of EasyUI's own set (its paths, at 1.7), which is gone.

/* ---------------------------------- Styles --------------------------------- */

// ioiti-ui: the design's tokens, a value for each theme, in place of EasyUI's neutrals and black/white washes;
// no focus ring of its own (design.css draws the one ring).
const muted = "text-muted-foreground";
const hair = "ring-1 ring-border";
const wash = "bg-surface-raised";
const iconBtn = `grid h-8 min-w-8 place-items-center rounded-lg text-muted-foreground duration-150 ${PRESSABLE} [-webkit-tap-highlight-color:transparent] max-sm:h-10 max-sm:min-w-10 [@media(hover:hover)]:hover:bg-surface-hover [@media(hover:hover)]:hover:text-foreground`;

/* ========================================================================== */
/*  Markdown (small, streaming-friendly, never touches innerHTML)             */
/* ========================================================================== */

type Block =
  | { type: "heading"; level: 1 | 2 | 3 | 4; text: string }
  | { type: "paragraph"; text: string }
  | { type: "code"; lang: string; code: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "quote"; text: string }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "hr" };

const RE = {
  fence: /^\s*```(.*)$/,
  heading: /^(#{1,4})\s+(.*)$/,
  ul: /^\s*[-*+]\s+(.*)$/,
  ol: /^\s*\d+[.)]\s+(.*)$/,
  quote: /^\s*>\s?(.*)$/,
  hr: /^\s*([-*_])(\s*\1){2,}\s*$/,
  tableDiv: /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/,
};

const splitRow = (l: string) =>
  l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((s) => s.trim());

function parseMarkdown(raw: string): Block[] {
  const lines = raw.replace(/\r\n?/g, "\n").split("\n");
  const out: Block[] = [];
  let i = 0;

  const startsBlock = (idx: number) => {
    const l = lines[idx];
    return (
      RE.fence.test(l) || RE.heading.test(l) || RE.hr.test(l) || RE.ul.test(l) || RE.ol.test(l) || RE.quote.test(l) ||
      (l.includes("|") && idx + 1 < lines.length && RE.tableDiv.test(lines[idx + 1]))
    );
  };

  while (i < lines.length) {
    const line = lines[i];

    const fence = line.match(RE.fence);
    if (fence) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !RE.fence.test(lines[i])) code.push(lines[i++]);
      i++; // closing fence (may be missing while streaming)
      // ioiti-ui: no language where the fence names none: its label is the provider's language's ("text").
      out.push({ type: "code", lang: fence[1].trim(), code: code.join("\n") });
      continue;
    }

    if (line.includes("|") && i + 1 < lines.length && RE.tableDiv.test(lines[i + 1])) {
      const headers = splitRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) rows.push(splitRow(lines[i++]));
      out.push({ type: "table", headers, rows });
      continue;
    }

    const h = line.match(RE.heading);
    if (h) {
      out.push({ type: "heading", level: h[1].length as 1 | 2 | 3 | 4, text: h[2] });
      i++;
      continue;
    }

    if (RE.hr.test(line)) {
      out.push({ type: "hr" });
      i++;
      continue;
    }

    if (RE.quote.test(line)) {
      const q: string[] = [];
      while (i < lines.length && RE.quote.test(lines[i])) q.push(lines[i++].match(RE.quote)![1]);
      out.push({ type: "quote", text: q.join(" ") });
      continue;
    }

    const isUl = RE.ul.test(line);
    if (isUl || RE.ol.test(line)) {
      const re = isUl ? RE.ul : RE.ol;
      const items: string[] = [];
      while (i < lines.length && re.test(lines[i])) items.push(lines[i++].match(re)![1]);
      out.push({ type: "list", ordered: !isUl, items });
      continue;
    }

    if (!line.trim()) {
      i++;
      continue;
    }

    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !(para.length && startsBlock(i))) para.push(lines[i++]);
    out.push({ type: "paragraph", text: para.join(" ") });
  }
  return out;
}

const INLINE = /(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\s][^*\n]*\*|\[[^\]\n]+\]\([^)\s]+(?:\s+"[^"]*")?\))/g;

// ioiti-ui: a same-site address (/runs/42) is drawn by the application's link, so that its router follows it.
function Link({ href, children }: { href: string | undefined; children: React.ReactNode }) {
  const AppLink = useLinkComponent();
  // ioiti-ui: its hint in the provider's language, a mail address's too.
  const words = useMessages().ai;
  const safe = safeHref(href);
  if (!safe) {
    // Unsafe or unparseable → plain text, never a link
    return (
      // ioiti-ui: a hint in place of the title, in the provider's language.
      <Hint content={words.linkBlocked} wrap>
        <span className="underline decoration-dotted decoration-muted-foreground underline-offset-4">
          {children}
        </span>
      </Hint>
    );
  }
  const external = isExternal(safe);
  const host = hostOf(safe, words.emailHost);
  const className = "inline-flex items-baseline gap-0.5 break-words rounded-sm font-medium text-foreground underline decoration-border underline-offset-[3px] transition-[text-decoration-color] duration-150 [@media(hover:hover)]:hover:decoration-current";
  if (!external) {
    return (
      <AppLink href={safe} className={className}>
        {children}
      </AppLink>
    );
  }
  return (
    // ioiti-ui: a hint in place of the title.
    <Hint content={host ? `${host} — ${safe}` : safe}>
      <a href={safe} target="_blank" rel="noopener noreferrer nofollow ugc" referrerPolicy="no-referrer" className={className}>
        {children}
        <ArrowUpRight aria-hidden className="size-[0.7em] translate-y-[0.05em] self-center text-muted-foreground" />
      </a>
    </Hint>
  );
}

// ioiti-ui: words that have just come, each fading in. Told by where it begins, a word that grows is the same one.
function comingWords(text: string, from: number): React.ReactNode[] {
  return Array.from(text.matchAll(/^\s+|\S+\s*/g), (word) => (
    <span key={`word-${from + word.index}`} className={FADES_IN}>
      {word[0]}
    </span>
  ));
}

// ioiti-ui: `seen`, how much of it was there before: what is past it has just come.
function renderInline(text: string, seen = text.length): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const plain = (from: number, to: number) => {
    const edge = Math.min(Math.max(from, seen), to);
    if (edge > from) nodes.push(text.slice(from, edge));
    if (to > edge) nodes.push(...comingWords(text.slice(edge, to), edge));
  };
  let last = 0;
  let m: RegExpExecArray | null;
  // A fresh regex per call: renderInline recurses, and a shared /g regex would
  // have its lastIndex clobbered by the nested call (infinite loop).
  const re = new RegExp(INLINE.source, "g");
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) plain(last, m.index);
    const t = m[0];
    const k = m.index;
    if (t.startsWith("`")) {
      nodes.push(
        <code key={k} className={`rounded-md px-1.5 py-0.5 font-mono text-[0.86em] text-foreground ${wash} ${hair}`}>
          {t.slice(1, -1)}
        </code>,
      );
    } else if (t.startsWith("**")) {
      nodes.push(<strong key={k} className="font-semibold text-foreground">{renderInline(t.slice(2, -2))}</strong>);
    } else if (t.startsWith("*")) {
      nodes.push(<em key={k}>{renderInline(t.slice(1, -1))}</em>);
    } else {
      const parts = t.match(/^\[([^\]]+)\]\(([^)\s]+)/);
      if (parts) nodes.push(<Link key={k} href={parts[2]}>{renderInline(parts[1])}</Link>);
    }
    last = re.lastIndex;
  }
  if (last < text.length) plain(last, text.length);
  return nodes;
}

/** ioiti-ui: how long what has just come is in words of its own: the time they take to fade in. */
const COMES_MS = timing(motionTransitions.easeFast).duration;

/**
 * ioiti-ui: the text of a block. What comes to one already drawn fades in, word by word, then is plain text as the rest of it.
 * `seen`: how much of it was there before it was drawn, all of it by default. Where nothing is animated (a test), it is one
 * text all along.
 */
function Written({ text, seen = text.length }: { text: string; seen?: number }) {
  const [settled, setSettled] = useState(seen);
  // Written again from its start, in the same place.
  if (settled > text.length) setSettled(text.length);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const comes = settled < text.length && typeof Element.prototype.animate === "function";
  // Not begun again at each word: what a long paragraph has in words is what came in the last moment, however fast.
  useEffect(() => {
    if (!comes || timer.current) return;
    timer.current = setTimeout(() => {
      timer.current = null;
      setSettled(text.length);
    }, COMES_MS);
  }, [comes, text, settled]);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
    },
    [],
  );
  return renderInline(text, comes ? settled : undefined);
}

/** ioiti-ui: a list, one item after the other: one that comes to a list already drawn fades in from its first word. */
function WrittenItems({ items, caret }: { items: string[]; caret: React.ReactNode }) {
  const [before] = useState(items.length);
  return items.map((item, index) => (
    <li key={index} className="break-words pl-1">
      <Written text={item} seen={index < before ? undefined : 0} />
      {index === items.length - 1 ? caret : null}
    </li>
  ));
}

// ioiti-ui: a table's frame, positioned, so that what it scrolls (its words for screen readers too) stays in it; wider
// than the answer and holding no control, a stop of the keyboard, which scrolls it (src/lib/scroll-region.ts).
function TableFrame({ children }: { children: React.ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  // ioiti-ui: named in the provider's language.
  const label = useMessages().ai.table;
  const region = useScrollRegion(frame, { label });
  // ioiti-ui: it fades on the side where there is more, inside its border, which stays whole.
  useFadingEdges(frame);
  return (
    <div className="rounded-xl border border-border/60">
      <div ref={frame} {...region} className="relative overflow-x-auto rounded-[inherit]">
        {children}
      </div>
    </div>
  );
}

function Caret() {
  const reduce = useReducedMotionConfig();
  return (
    <motion.span
      aria-hidden
      data-caret=""
      className="ml-[3px] inline-block h-[1.05em] w-[2px] translate-y-[0.2em] rounded-full bg-current"
      animate={reduce ? { opacity: 0.7 } : { opacity: [1, 0.15, 1] }}
      transition={reduce ? undefined : { ...motionTransitions.easeSoft, repeat: Infinity, duration: 1.1 }}
    />
  );
}

/* ========================================================================== */
/*  Code                                                                      */
/* ========================================================================== */

// ioiti-ui: the package's own CodeBlock (its colours, its copy button, its frame) draws a fence; EasyUI's
// CodeBlock, which would have shadowed it among the exports, is gone. A fence's language is coloured when
// the CodeBlock knows it, and said above it.
const LANGUAGES: Record<string, CodeLanguage> = {
  json: "json", js: "js", javascript: "js", jsx: "jsx", ts: "ts", typescript: "ts", tsx: "tsx", css: "css",
  sh: "shell", bash: "shell", shell: "shell", zsh: "shell",
};

/* ========================================================================== */
/*  Header                                                                    */
/* ========================================================================== */

export interface AIResponseHeaderProps {
  /** ioiti-ui: "Assistant" in the provider's language by default. */
  title?: string;
  modelBadge?: string;
  timestamp?: string;
  icon?: React.ReactNode;
  className?: string;
}

// ioiti-ui: the orb in the colours of the things compared (chart-colours), the accent's under a look with one.
function Orb({ active }: { active: boolean }) {
  const reduce = useReducedMotionConfig();
  return (
    <motion.span
      aria-hidden
      className="relative block size-[18px] shrink-0 rounded-full bg-[conic-gradient(from_200deg,var(--chart-compare-1),var(--chart-compare-2),var(--chart-compare-3),var(--chart-compare-4),var(--chart-compare-1))] ring-1 ring-border accent:bg-(image:--brand-fill)"
      animate={active && !reduce ? { rotate: 360 } : { rotate: 0 }}
      transition={active && !reduce ? { repeat: Infinity, duration: 7, ease: "linear" } : motionTransitions.easeSoft}
    />
  );
}

const Shimmer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const reduce = useReducedMotionConfig();
  return (
    <motion.span
      // ioiti-ui: the shimmer between the muted text and the text, in both themes.
      className="bg-[linear-gradient(90deg,var(--muted-foreground)_35%,var(--foreground)_50%,var(--muted-foreground)_65%)] bg-clip-text text-transparent"
      style={{ backgroundSize: "250% 100%" }}
      animate={reduce ? undefined : { backgroundPosition: ["120% 0", "-120% 0"] }}
      transition={reduce ? undefined : { repeat: Infinity, duration: 1.8, ease: "linear" }}
    >
      {children}
    </motion.span>
  );
};

export const AIResponseHeader: React.FC<AIResponseHeaderProps> = ({
  title,
  modelBadge,
  timestamp,
  icon,
  className,
}) => {
  const { status, modelName, thinking } = useAIResponseContext();
  // ioiti-ui: its words in the provider's language, its title given over them.
  const words = useMessages().ai;
  const badge = modelBadge || modelName;
  const busy = status === "streaming" || status === "generating";

  return (
    <header className={cx("flex items-center justify-between gap-3", className)}>
      <div className="flex min-w-0 items-center gap-2.5">
        {icon ?? <Orb active={busy} />}
        <span className="truncate text-sm font-medium tracking-[-0.01em] text-foreground">{title ?? words.assistant}</span>
        {badge && <span className={`truncate text-xs ${muted}`}>{badge}</span>}
      </div>

      <div className={`flex shrink-0 items-center gap-3 text-xs ${muted}`} role="status" aria-live="polite">
        {status === "streaming" && (
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 animate-pulse rounded-full bg-positive" aria-hidden />
            {words.streaming}
          </span>
        )}
        {/* ioiti-ui: said once: under the header, when what it is doing is given. */}
        {status === "generating" && !thinking && <Shimmer>{words.thinking}</Shimmer>}
        {status === "cancelled" && <span>{words.stopped}</span>}
        {timestamp && <span className="hidden tabular-nums sm:inline">{timestamp}</span>}
      </div>
    </header>
  );
};

/* ========================================================================== */
/*  Thinking (ioiti-ui's own)                                                 */
/* ========================================================================== */

// Three dots rising and fading in turn while it works; reduced, they only fade.
function Dots() {
  const reduce = useReducedMotionConfig();
  return (
    <span aria-hidden className="flex h-5 items-center gap-[3px] text-muted-foreground accent:text-brand">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="block size-[5px] rounded-full bg-current"
          animate={reduce ? { opacity: [0.35, 1, 0.35] } : { opacity: [0.35, 1, 0.35], y: [0, -3, 0] }}
          transition={{ ...motionTransitions.easeSoft, repeat: Infinity, duration: 1.2, delay: i * 0.16 }}
        />
      ))}
    </span>
  );
}

function millisOf(value: string | number | Date | undefined): number | null {
  if (value === undefined) return null;
  const time = value instanceof Date ? value.getTime() : typeof value === "number" ? value : Date.parse(value);
  return Number.isFinite(time) ? time : null;
}

// The line shown: the same text where it still is, else the same place (a sentence growing as it streams).
function placeOf(shown: { index: number; text: string | null }, lines: string[]): number {
  const found = shown.text === null ? -1 : lines.indexOf(shown.text);
  return found >= 0 ? found : Math.min(shown.index, Math.max(0, lines.length - 1));
}

/**
 * What an assistant is doing while nothing of its answer is written: dots rising in turn, what it does now under
 * a shimmer, the time it has taken, and under them what it is about, a line at a time (held while the pointer is
 * on it). Only what it does is read out as it changes, never a line turning or a second passing.
 */
export const AIResponseThinking: React.FC<AIResponseThinkingProps> = ({ label, lines = [], since, interval = 4, className }) => {
  const reduce = useReducedMotionConfig();
  // ioiti-ui: the time it has taken as the provider's locale writes it, in its words.
  const { formatSpan } = useFormat();
  const now = useNow(1000);
  const started = millisOf(since);
  const [shown, setShown] = useState<{ index: number; text: string | null }>({ index: 0, text: null });
  const [held, setHeld] = useState(false);
  const latest = useRef(lines);
  useEffect(() => {
    latest.current = lines;
  });
  const turns = lines.length > 1 && !held;

  // The next line every `interval`, read from the lines then: lines rewritten as they stream do not hold it back.
  useEffect(() => {
    if (!turns) return;
    const timer = setInterval(() => {
      setShown((before) => {
        const all = latest.current;
        if (all.length === 0) return before;
        const index = (placeOf(before, all) + 1) % all.length;
        return { index, text: all[index] };
      });
    }, interval * 1000);
    return () => clearInterval(timer);
  }, [turns, interval]);

  const place = placeOf(shown, lines);
  const line = lines[place];

  return (
    <div className={cx("grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2.5 gap-y-1 pt-5 pb-2", className)}>
      <Dots />
      <div className="flex min-w-0 items-baseline gap-2 text-sm tracking-[-0.01em]">
        <span role="status" className="min-w-0 truncate font-medium">
          <Shimmer>{label}</Shimmer>
        </span>
        {started !== null && (
          <span className={`shrink-0 text-xs tabular-nums ${muted}`}>{formatSpan((now - started) / 1000)}</span>
        )}
      </div>
      {line !== undefined && (
        <div
          className="relative col-start-2 h-[3em] text-xs leading-[1.5]"
          onPointerEnter={() => setHeld(true)}
          onPointerLeave={() => setHeld(false)}
        >
          <AnimatePresence initial={false}>
            <motion.p
              key={place}
              className={`absolute inset-x-0 top-0 line-clamp-2 break-words ${muted}`}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0, transition: motionTransitions.easeSoft }}
              exit={reduce ? { opacity: 0, transition: motionTransitions.easeExit } : { opacity: 0, y: -4, transition: motionTransitions.easeExit }}
            >
              {line}
            </motion.p>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

/* ========================================================================== */
/*  Content                                                                   */
/* ========================================================================== */

export interface AIResponseContentProps {
  className?: string;
}

export const AIResponseContent: React.FC<AIResponseContentProps> = (props) => {
  const { content, status } = useAIResponseContext();
  // ioiti-ui: what it was doing gives way to its first words, an answer to an error, the two crossing in one place.
  const shown = status === "generating" && !content ? "waiting" : status === "error" ? "error" : content ? "content" : "idle";
  return (
    <div className="relative min-w-0">
      <CrossFade of={shown} className="min-w-0">
        <ResponseBody {...props} content={content} status={status} />
      </CrossFade>
    </div>
  );
};

/** ioiti-ui: the content and its state given, not read: what leaves goes on showing what it showed. */
const ResponseBody: React.FC<AIResponseContentProps & { content: string; status: AIResponseStatus }> = ({ className, content, status }) => {
  const { onRegenerate, thinking } = useAIResponseContext();
  const reduce = useReducedMotionConfig();
  // ioiti-ui: its words in the provider's language.
  const words = useMessages().ai;
  const blocks = useMemo(() => parseMarkdown(content), [content]);
  const streaming = status === "streaming";

  if (status === "generating" && !content) {
    // ioiti-ui: what it is doing, when given, in place of a skeleton.
    if (thinking) return <AIResponseThinking {...thinking} />;
    return (
      <div className="space-y-2.5 py-5" role="status" aria-label={words.generating}>
        {["w-3/4", "w-11/12", "w-1/2"].map((w, i) => (
          <motion.div
            key={i}
            className={`h-2.5 rounded-full bg-surface-hover ${w}`}
            animate={reduce ? undefined : { opacity: [0.5, 1, 0.5] }}
            transition={reduce ? undefined : { ...motionTransitions.easeSoft, repeat: Infinity, duration: 1.6, delay: i * 0.15 }}
          />
        ))}
      </div>
    );
  }

  if (status === "error") {
    return (
      <div role="alert" className="my-5 flex items-start gap-3 rounded-xl bg-negative/5 p-4 ring-1 ring-negative/30 dark:bg-negative/10">
        <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-negative" />
        <div className="min-w-0 flex-1 text-sm leading-relaxed">
          <p className="font-medium text-foreground">{words.unfinished}</p>
          <p className={`mt-0.5 break-words ${muted}`}>{content || words.unfinishedReason}</p>
          {onRegenerate && (
            <button type="button" onClick={onRegenerate} className="mt-2 cursor-pointer rounded-md text-sm font-medium text-foreground underline decoration-border underline-offset-2">
              {words.tryAgain}
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!content) {
    return <p className={`py-8 text-center text-sm ${muted}`}>{words.idle}</p>;
  }

  const lastIdx = blocks.length - 1;
  const caretAt = (idx: number) => streaming && idx === lastIdx;
  const enter = streaming && !reduce ? { opacity: 0, y: 5 } : false;

  return (
    <div
      aria-live={streaming ? "polite" : "off"}
      aria-busy={streaming}
      className={cx("min-w-0 space-y-4 py-5 text-sm leading-[1.7] tracking-[-0.003em] text-foreground", className)}
    >
      {blocks.map((b, idx) => {
        const key = `${idx}-${b.type}`;
        const caret = caretAt(idx) ? <Caret /> : null;
        const wrap = (node: React.ReactNode) => (
          <motion.div key={key} className="min-w-0" initial={enter} animate={{ opacity: 1, y: 0 }} transition={EASE_OUT}>
            {node}
          </motion.div>
        );

        switch (b.type) {
          case "heading": {
            const size = { 1: "text-lg", 2: "text-base", 3: "text-sm", 4: "text-sm" }[b.level];
            return wrap(
              <h3 className={`${size} pt-2 font-semibold leading-snug tracking-[-0.02em] text-foreground`}>
                <Written text={b.text} />
                {caret}
              </h3>,
            );
          }
          case "paragraph":
            return wrap(<p className="break-words"><Written text={b.text} />{caret}</p>);
          case "code":
            // ioiti-ui: the package's code block, which scrolls a long line in itself.
            return wrap(<CodeBlock code={b.code} language={LANGUAGES[b.lang.toLowerCase()] ?? "text"} label={b.lang || words.plainText} className="my-4" />);
          case "list": {
            const Tag = b.ordered ? "ol" : "ul";
            return wrap(
              <Tag className={cx("space-y-1.5 pl-5 marker:text-muted-foreground", b.ordered ? "list-decimal marker:tabular-nums" : "list-disc")}>
                <WrittenItems items={b.items} caret={caret} />
              </Tag>,
            );
          }
          case "quote":
            return wrap(
              <blockquote className="border-l-2 border-border pl-4 text-muted-foreground">
                <Written text={b.text} />
                {caret}
              </blockquote>,
            );
          case "hr":
            return wrap(<hr className="border-border" />);
          case "table":
            return wrap(
              <TableFrame>
                <table className="w-full min-w-[320px] border-collapse text-left text-sm">
                  <thead>
                    <tr className={`${wash} text-xs font-medium ${muted}`}>
                      {b.headers.map((h, j) => (
                        <th key={j} scope="col" className="px-3.5 py-2.5 font-medium">{renderInline(h)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {b.rows.map((row, r) => (
                      <tr key={r}>
                        {row.map((cell, c) => (
                          <td key={c} className="px-3.5 py-2.5 text-foreground">{renderInline(cell)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableFrame>,
            );
        }
      })}
      {streaming && blocks[lastIdx]?.type !== undefined && ["code", "table", "hr"].includes(blocks[lastIdx].type) && <Caret />}
    </div>
  );
};

/* ========================================================================== */
/*  Sources                                                                   */
/* ========================================================================== */

export interface AIResponseSourcesProps {
  sources?: AIResponseSource[];
  /** ioiti-ui: "Sources" in the provider's language by default. */
  title?: string;
  defaultExpanded?: boolean;
  className?: string;
}

export const AIResponseSources: React.FC<AIResponseSourcesProps> = ({
  sources: propSources,
  title,
  defaultExpanded = false,
  className,
}) => {
  const { sources: ctx } = useAIResponseContext();
  const AppLink = useLinkComponent();
  // ioiti-ui: its words in the provider's language, its title given over them; its numbers in its locale.
  const words = useMessages().ai;
  const { formatNumber } = useFormat();
  const sources = propSources ?? ctx;
  const [open, setOpen] = useState(defaultExpanded);
  if (!sources?.length) return null;

  return (
    <div className={cx("pt-2", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg pr-2 text-sm text-muted-foreground transition-colors duration-150 [@media(hover:hover)]:hover:text-foreground"
      >
        <ChevronDown aria-hidden className={cx("size-3.5", CHEVRON, open && "rotate-180")} />
        {title ?? words.sources}
        <span className="tabular-nums text-muted-foreground">{formatNumber(sources.length)}</span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            // ioiti-ui: it unfolds as every part does (motion-recipes.ts).
            {...motionEntrances.fold()}
            className="overflow-hidden"
          >
            {sources.map((s, i) => {
              const href = safeHref(s.url);
              const host = href ? hostOf(href, words.emailHost) : "";
              const inner = (
                <>
                  <span className="mt-px w-4 shrink-0 text-right text-[11px] tabular-nums text-muted-foreground">{formatNumber(i + 1)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline gap-2">
                      <span className="truncate text-sm font-medium text-foreground">{s.title}</span>
                      {host && <span className="shrink-0 text-xs text-muted-foreground">{host}</span>}
                    </span>
                    {s.snippet && <span className={`mt-0.5 line-clamp-1 block text-xs ${muted}`}>{s.snippet}</span>}
                  </span>
                  {href && isExternal(href) && <ArrowUpRight aria-hidden className="mt-0.5 size-3 shrink-0 text-muted-foreground" />}
                </>
              );
              const row = "flex items-start gap-3 rounded-lg px-2.5 py-2";
              const linkRow = `${row} transition-colors duration-150 [@media(hover:hover)]:hover:bg-surface-hover`;
              return (
                <li key={s.id ?? i}>
                  {href && isExternal(href) ? (
                    // ioiti-ui: a hint in place of the title.
                    <Hint content={href}>
                      <a href={href} target="_blank" rel="noopener noreferrer nofollow ugc" referrerPolicy="no-referrer" className={linkRow}>
                        {inner}
                      </a>
                    </Hint>
                  ) : href ? (
                    // ioiti-ui: a same-site source is the application's link.
                    <AppLink href={href} className={linkRow}>
                      {inner}
                    </AppLink>
                  ) : s.url ? (
                    <Hint content={words.linkBlocked} wrap className="flex w-full">
                      <div className={cx(row, "w-full")}>{inner}</div>
                    </Hint>
                  ) : (
                    <div className={row}>{inner}</div>
                  )}
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ========================================================================== */
/*  Tools summary                                                             */
/* ========================================================================== */

export interface AIResponseToolsSummaryProps {
  toolCount: number;
  tools?: Array<{ name: string; status?: "success" | "running" | "error"; duration?: string }>;
  onToggleDetails?: () => void;
  className?: string;
}

// ioiti-ui: the design's tones, a value for each theme.
const DOT = { success: "bg-positive", running: "animate-pulse bg-warning", error: "bg-negative" } as const;

export const AIResponseToolsSummary: React.FC<AIResponseToolsSummaryProps> = ({
  toolCount,
  tools = [],
  onToggleDetails,
  className,
}) => {
  const [open, setOpen] = useState(false);
  // ioiti-ui: its words in the provider's language, the tools counted as it counts them ("Used 1 tool").
  const words = useMessages().ai;
  const said = { success: words.toolSuccess, running: words.toolRunning, error: words.toolError };
  if (toolCount <= 0) return null;

  return (
    <div className={cx("pt-1", className)}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          onToggleDetails?.();
        }}
        className={`inline-flex h-8 items-center gap-2 rounded-full bg-surface-hover pl-3 pr-2.5 text-sm text-muted-foreground ${hair} duration-150 ${PRESSABLE} [@media(hover:hover)]:hover:text-foreground`}
      >
        <Wrench aria-hidden className="size-3" />
        {words.toolsUsed(toolCount)}
        <ChevronDown aria-hidden className={cx("size-3", CHEVRON, open && "rotate-180")} />
      </button>

      <AnimatePresence initial={false}>
        {open && tools.length > 0 && (
          <motion.ul
            {...motionEntrances.fold()}
            className="overflow-hidden"
          >
            {tools.map((t, i) => (
              <li key={i} className="flex items-center justify-between gap-3 px-1 py-1.5 text-[13px]">
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className={cx("size-1.5 shrink-0 rounded-full", DOT[t.status ?? "success"])} aria-hidden />
                  <span className="truncate font-mono text-foreground">{t.name}</span>
                  <span className="sr-only">{said[t.status ?? "success"]}</span>
                </span>
                {t.duration && <span className="shrink-0 tabular-nums text-muted-foreground">{t.duration}</span>}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ========================================================================== */
/*  Actions                                                                   */
/* ========================================================================== */

export interface AIResponseActionsProps {
  className?: string;
}

export const AIResponseActions: React.FC<AIResponseActionsProps> = ({ className }) => {
  const { copied, copyContent, onRegenerate, onFeedback, feedback, status, content } = useAIResponseContext();
  // ioiti-ui: its hints and names in the provider's language.
  const words = useMessages().ai;
  const copiedOnce = useChanged(copied);
  const busy = status === "streaming" || status === "generating";
  const chosen = "bg-surface-hover !text-foreground";
  // ioiti-ui: nothing to copy, regenerate or judge before its first word.
  if (status === "generating" && !content) return null;

  // ioiti-ui: each title a hint (a disabled button's on its focusable wrapper); feedback only when it goes somewhere.
  return (
    <div className={cx("-ml-2 flex items-center gap-0.5 pt-3", className)}>
      <Hint content={copied ? words.copied : words.copy}>
        <button type="button" onClick={copyContent} className={iconBtn} aria-label={copied ? words.responseCopied : words.copyResponse}>
          {copied ? (
            <Check aria-hidden className={cx("size-[15px] text-positive", FADES_IN)} />
          ) : (
            <Copy aria-hidden className={cx("size-[15px]", copiedOnce && FADES_IN)} />
          )}
        </button>
      </Hint>

      {onRegenerate && (
        <Hint content={words.regenerate} wrap={busy}>
          <button type="button" onClick={onRegenerate} disabled={busy} className={iconBtn} aria-label={words.regenerateResponse}>
            <RotateCcw aria-hidden className={cx("size-[15px]", busy && "motion-safe:animate-spin")} />
          </button>
        </Hint>
      )}

      {onFeedback && (
        <>
          <span className="mx-1 h-4 w-px bg-border" aria-hidden />

          <Hint content={words.goodResponse}>
            <button
              type="button"
              onClick={() => onFeedback("like")}
              aria-pressed={feedback === "like"}
              aria-label={words.goodResponse}
              className={cx(iconBtn, feedback === "like" && chosen)}
            >
              <ThumbsUp aria-hidden className="size-[15px]" />
            </button>
          </Hint>
          <Hint content={words.poorResponse}>
            <button
              type="button"
              onClick={() => onFeedback("dislike")}
              aria-pressed={feedback === "dislike"}
              aria-label={words.poorResponse}
              className={cx(iconBtn, feedback === "dislike" && chosen)}
            >
              <ThumbsDown aria-hidden className="size-[15px]" />
            </button>
          </Hint>
        </>
      )}
    </div>
  );
};

/* ========================================================================== */
/*  Root                                                                      */
/* ========================================================================== */

export interface AIResponseProps {
  /** Markdown text. Safe to stream into: unfinished code fences and lists render fine */
  content?: string;
  status?: AIResponseStatus;
  /** ioiti-ui: no default (EasyUI's "EasyAI 2.0"): without one, no badge. */
  modelName?: string;
  sources?: AIResponseSource[];
  onRegenerate?: () => void;
  onFeedback?: (type: "like" | "dislike") => void;
  /** ioiti-ui: the feedback given before (kept by the application), shown pressed. */
  feedback?: "like" | "dislike" | null;
  /** ioiti-ui: what it is doing while nothing of its answer is written (`AIResponseThinking`), in place of a skeleton. */
  thinking?: AIResponseThinkingProps;
  className?: string;
  /** Custom composition using the compound parts. Defaults to header + content + sources + actions */
  children?: React.ReactNode;
}

export const AIResponse: React.FC<AIResponseProps> = ({
  content = "",
  status = "complete",
  modelName,
  sources = [],
  onRegenerate,
  onFeedback,
  feedback: given = null,
  thinking,
  className,
  children,
}) => {
  const { copied, copy } = useCopy();
  // ioiti-ui: named in the provider's language.
  const words = useMessages().ai;
  const [feedback, setFeedback] = useState<"like" | "dislike" | null>(given);
  useEffect(() => setFeedback(given), [given]);

  const value: AIResponseContextValue = {
    content,
    status,
    modelName,
    sources,
    copied,
    copyContent: () => void copy(content),
    onRegenerate,
    onFeedback: onFeedback
      ? (type) => {
          setFeedback((prev) => (prev === type ? null : type));
          onFeedback(type);
        }
      : undefined,
    feedback,
    thinking,
  };

  return (
    <AIResponseContext.Provider value={value}>
      <article
        aria-label={words.response}
        aria-busy={status === "streaming" || status === "generating"}
        // ioiti-ui: a section, as a Panel (its border, its surface, no shadow), glass under the glass material.
        className={cx(
          SECTION, "w-full min-w-0 p-4 text-foreground antialiased sm:p-6",
          className,
        )}
      >
        {children ?? (
          <>
            <AIResponseHeader />
            <AIResponseContent />
            {/* ioiti-ui: what comes once it has something to say unfolds under it. */}
            <Unfold>{sources.length > 0 && <AIResponseSources />}</Unfold>
            <Unfold>{!(status === "generating" && !content) && <AIResponseActions />}</Unfold>
          </>
        )}
      </article>
    </AIResponseContext.Provider>
  );
};
