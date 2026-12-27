"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, } from "react";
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
export function safeHref(raw, allowed = ALLOWED_PROTOCOLS) {
    if (!raw)
        return null;
    const value = raw.trim();
    // eslint-disable-next-line no-control-regex
    if (!value || /[\u0000-\u001f\u007f]/.test(value))
        return null;
    let url;
    try {
        url = new URL(value, RELATIVE_BASE);
    }
    catch {
        return null;
    }
    // Relative reference: "/docs", "./x", "#section", "?q=1"
    if (url.origin === RELATIVE_BASE)
        return value;
    if (!allowed.includes(url.protocol))
        return null;
    if (url.username || url.password)
        return null; // https://trusted.com@evil.com tricks
    return url.href; // normalized, never the raw string
}
// ioiti-ui: a mail address said in the provider's language ("email"), given by the component that draws it.
function hostOf(href, email) {
    try {
        const u = new URL(href, RELATIVE_BASE);
        if (u.origin === RELATIVE_BASE)
            return "";
        if (u.protocol === "mailto:")
            return email;
        return u.hostname.replace(/^www\./, "");
    }
    catch {
        return "";
    }
}
const isExternal = (href) => {
    try {
        return new URL(href, RELATIVE_BASE).origin !== RELATIVE_BASE;
    }
    catch {
        return false;
    }
};
const AIResponseContext = createContext(null);
export function useAIResponseContext() {
    const ctx = useContext(AIResponseContext);
    if (!ctx)
        throw new Error("AIResponse compound components must be used within <AIResponse>");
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
    const timer = useRef(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);
    const copy = useCallback(async (text) => {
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
const RE = {
    fence: /^\s*```(.*)$/,
    heading: /^(#{1,4})\s+(.*)$/,
    ul: /^\s*[-*+]\s+(.*)$/,
    ol: /^\s*\d+[.)]\s+(.*)$/,
    quote: /^\s*>\s?(.*)$/,
    hr: /^\s*([-*_])(\s*\1){2,}\s*$/,
    tableDiv: /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/,
};
const splitRow = (l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((s) => s.trim());
function parseMarkdown(raw) {
    const lines = raw.replace(/\r\n?/g, "\n").split("\n");
    const out = [];
    let i = 0;
    const startsBlock = (idx) => {
        const l = lines[idx];
        return (RE.fence.test(l) || RE.heading.test(l) || RE.hr.test(l) || RE.ul.test(l) || RE.ol.test(l) || RE.quote.test(l) ||
            (l.includes("|") && idx + 1 < lines.length && RE.tableDiv.test(lines[idx + 1])));
    };
    while (i < lines.length) {
        const line = lines[i];
        const fence = line.match(RE.fence);
        if (fence) {
            const code = [];
            i++;
            while (i < lines.length && !RE.fence.test(lines[i]))
                code.push(lines[i++]);
            i++; // closing fence (may be missing while streaming)
            // ioiti-ui: no language where the fence names none: its label is the provider's language's ("text").
            out.push({ type: "code", lang: fence[1].trim(), code: code.join("\n") });
            continue;
        }
        if (line.includes("|") && i + 1 < lines.length && RE.tableDiv.test(lines[i + 1])) {
            const headers = splitRow(line);
            i += 2;
            const rows = [];
            while (i < lines.length && lines[i].includes("|") && lines[i].trim())
                rows.push(splitRow(lines[i++]));
            out.push({ type: "table", headers, rows });
            continue;
        }
        const h = line.match(RE.heading);
        if (h) {
            out.push({ type: "heading", level: h[1].length, text: h[2] });
            i++;
            continue;
        }
        if (RE.hr.test(line)) {
            out.push({ type: "hr" });
            i++;
            continue;
        }
        if (RE.quote.test(line)) {
            const q = [];
            while (i < lines.length && RE.quote.test(lines[i]))
                q.push(lines[i++].match(RE.quote)[1]);
            out.push({ type: "quote", text: q.join(" ") });
            continue;
        }
        const isUl = RE.ul.test(line);
        if (isUl || RE.ol.test(line)) {
            const re = isUl ? RE.ul : RE.ol;
            const items = [];
            while (i < lines.length && re.test(lines[i]))
                items.push(lines[i++].match(re)[1]);
            out.push({ type: "list", ordered: !isUl, items });
            continue;
        }
        if (!line.trim()) {
            i++;
            continue;
        }
        const para = [];
        while (i < lines.length && lines[i].trim() && !(para.length && startsBlock(i)))
            para.push(lines[i++]);
        out.push({ type: "paragraph", text: para.join(" ") });
    }
    return out;
}
const INLINE = /(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\s][^*\n]*\*|\[[^\]\n]+\]\([^)\s]+(?:\s+"[^"]*")?\))/g;
// ioiti-ui: a same-site address (/runs/42) is drawn by the application's link, so that its router follows it.
function Link({ href, children }) {
    const AppLink = useLinkComponent();
    // ioiti-ui: its hint in the provider's language, a mail address's too.
    const words = useMessages().ai;
    const safe = safeHref(href);
    if (!safe) {
        // Unsafe or unparseable → plain text, never a link
        return (_jsx(Hint, { content: words.linkBlocked, wrap: true, children: _jsx("span", { className: "underline decoration-dotted decoration-muted-foreground underline-offset-4", children: children }) }));
    }
    const external = isExternal(safe);
    const host = hostOf(safe, words.emailHost);
    const className = "inline-flex items-baseline gap-0.5 break-words rounded-sm font-medium text-foreground underline decoration-border underline-offset-[3px] transition-[text-decoration-color] duration-150 [@media(hover:hover)]:hover:decoration-current";
    if (!external) {
        return (_jsx(AppLink, { href: safe, className: className, children: children }));
    }
    return (_jsx(Hint, { content: host ? `${host} — ${safe}` : safe, children: _jsxs("a", { href: safe, target: "_blank", rel: "noopener noreferrer nofollow ugc", referrerPolicy: "no-referrer", className: className, children: [children, _jsx(ArrowUpRight, { "aria-hidden": true, className: "size-[0.7em] translate-y-[0.05em] self-center text-muted-foreground" })] }) }));
}
// ioiti-ui: words that have just come, each fading in. Told by where it begins, a word that grows is the same one.
function comingWords(text, from) {
    return Array.from(text.matchAll(/^\s+|\S+\s*/g), (word) => (_jsx("span", { className: FADES_IN, children: word[0] }, `word-${from + word.index}`)));
}
// ioiti-ui: `seen`, how much of it was there before: what is past it has just come.
function renderInline(text, seen = text.length) {
    const nodes = [];
    const plain = (from, to) => {
        const edge = Math.min(Math.max(from, seen), to);
        if (edge > from)
            nodes.push(text.slice(from, edge));
        if (to > edge)
            nodes.push(...comingWords(text.slice(edge, to), edge));
    };
    let last = 0;
    let m;
    // A fresh regex per call: renderInline recurses, and a shared /g regex would
    // have its lastIndex clobbered by the nested call (infinite loop).
    const re = new RegExp(INLINE.source, "g");
    while ((m = re.exec(text)) !== null) {
        if (m.index > last)
            plain(last, m.index);
        const t = m[0];
        const k = m.index;
        if (t.startsWith("`")) {
            nodes.push(_jsx("code", { className: `rounded-md px-1.5 py-0.5 font-mono text-[0.86em] text-foreground ${wash} ${hair}`, children: t.slice(1, -1) }, k));
        }
        else if (t.startsWith("**")) {
            nodes.push(_jsx("strong", { className: "font-semibold text-foreground", children: renderInline(t.slice(2, -2)) }, k));
        }
        else if (t.startsWith("*")) {
            nodes.push(_jsx("em", { children: renderInline(t.slice(1, -1)) }, k));
        }
        else {
            const parts = t.match(/^\[([^\]]+)\]\(([^)\s]+)/);
            if (parts)
                nodes.push(_jsx(Link, { href: parts[2], children: renderInline(parts[1]) }, k));
        }
        last = re.lastIndex;
    }
    if (last < text.length)
        plain(last, text.length);
    return nodes;
}
/** ioiti-ui: how long what has just come is in words of its own: the time they take to fade in. */
const COMES_MS = timing(motionTransitions.easeFast).duration;
/**
 * ioiti-ui: the text of a block. What comes to one already drawn fades in, word by word, then is plain text as the rest of it.
 * `seen`: how much of it was there before it was drawn, all of it by default. Where nothing is animated (a test), it is one
 * text all along.
 */
function Written({ text, seen = text.length }) {
    const [settled, setSettled] = useState(seen);
    // Written again from its start, in the same place.
    if (settled > text.length)
        setSettled(text.length);
    const timer = useRef(null);
    const comes = settled < text.length && typeof Element.prototype.animate === "function";
    // Not begun again at each word: what a long paragraph has in words is what came in the last moment, however fast.
    useEffect(() => {
        if (!comes || timer.current)
            return;
        timer.current = setTimeout(() => {
            timer.current = null;
            setSettled(text.length);
        }, COMES_MS);
    }, [comes, text, settled]);
    useEffect(() => () => {
        if (timer.current)
            clearTimeout(timer.current);
        timer.current = null;
    }, []);
    return renderInline(text, comes ? settled : undefined);
}
/** ioiti-ui: a list, one item after the other: one that comes to a list already drawn fades in from its first word. */
function WrittenItems({ items, caret }) {
    const [before] = useState(items.length);
    return items.map((item, index) => (_jsxs("li", { className: "break-words pl-1", children: [_jsx(Written, { text: item, seen: index < before ? undefined : 0 }), index === items.length - 1 ? caret : null] }, index)));
}
// ioiti-ui: a table's frame, positioned, so that what it scrolls (its words for screen readers too) stays in it; wider
// than the answer and holding no control, a stop of the keyboard, which scrolls it (src/lib/scroll-region.ts).
function TableFrame({ children }) {
    const frame = useRef(null);
    // ioiti-ui: named in the provider's language.
    const label = useMessages().ai.table;
    const region = useScrollRegion(frame, { label });
    // ioiti-ui: it fades on the side where there is more, inside its border, which stays whole.
    useFadingEdges(frame);
    return (_jsx("div", { className: "rounded-xl border border-border/60", children: _jsx("div", { ref: frame, ...region, className: "relative overflow-x-auto rounded-[inherit]", children: children }) }));
}
function Caret() {
    const reduce = useReducedMotionConfig();
    return (_jsx(motion.span, { "aria-hidden": true, "data-caret": "", className: "ml-[3px] inline-block h-[1.05em] w-[2px] translate-y-[0.2em] rounded-full bg-current", animate: reduce ? { opacity: 0.7 } : { opacity: [1, 0.15, 1] }, transition: reduce ? undefined : { ...motionTransitions.easeSoft, repeat: Infinity, duration: 1.1 } }));
}
/* ========================================================================== */
/*  Code                                                                      */
/* ========================================================================== */
// ioiti-ui: the package's own CodeBlock (its colours, its copy button, its frame) draws a fence; EasyUI's
// CodeBlock, which would have shadowed it among the exports, is gone. A fence's language is coloured when
// the CodeBlock knows it, and said above it.
const LANGUAGES = {
    json: "json", js: "js", javascript: "js", jsx: "jsx", ts: "ts", typescript: "ts", tsx: "tsx", css: "css",
    sh: "shell", bash: "shell", shell: "shell", zsh: "shell",
};
// ioiti-ui: the orb in the colours of the things compared (chart-colours), the accent's under a look with one.
function Orb({ active }) {
    const reduce = useReducedMotionConfig();
    return (_jsx(motion.span, { "aria-hidden": true, className: "relative block size-[18px] shrink-0 rounded-full bg-[conic-gradient(from_200deg,var(--chart-compare-1),var(--chart-compare-2),var(--chart-compare-3),var(--chart-compare-4),var(--chart-compare-1))] ring-1 ring-border accent:bg-(image:--brand-fill)", animate: active && !reduce ? { rotate: 360 } : { rotate: 0 }, transition: active && !reduce ? { repeat: Infinity, duration: 7, ease: "linear" } : motionTransitions.easeSoft }));
}
const Shimmer = ({ children }) => {
    const reduce = useReducedMotionConfig();
    return (_jsx(motion.span
    // ioiti-ui: the shimmer between the muted text and the text, in both themes.
    , { 
        // ioiti-ui: the shimmer between the muted text and the text, in both themes.
        className: "bg-[linear-gradient(90deg,var(--muted-foreground)_35%,var(--foreground)_50%,var(--muted-foreground)_65%)] bg-clip-text text-transparent", style: { backgroundSize: "250% 100%" }, animate: reduce ? undefined : { backgroundPosition: ["120% 0", "-120% 0"] }, transition: reduce ? undefined : { repeat: Infinity, duration: 1.8, ease: "linear" }, children: children }));
};
export const AIResponseHeader = ({ title, modelBadge, timestamp, icon, className, }) => {
    const { status, modelName, thinking } = useAIResponseContext();
    // ioiti-ui: its words in the provider's language, its title given over them.
    const words = useMessages().ai;
    const badge = modelBadge || modelName;
    const busy = status === "streaming" || status === "generating";
    return (_jsxs("header", { className: cx("flex items-center justify-between gap-3", className), children: [_jsxs("div", { className: "flex min-w-0 items-center gap-2.5", children: [icon ?? _jsx(Orb, { active: busy }), _jsx("span", { className: "truncate text-sm font-medium tracking-[-0.01em] text-foreground", children: title ?? words.assistant }), badge && _jsx("span", { className: `truncate text-xs ${muted}`, children: badge })] }), _jsxs("div", { className: `flex shrink-0 items-center gap-3 text-xs ${muted}`, role: "status", "aria-live": "polite", children: [status === "streaming" && (_jsxs("span", { className: "flex items-center gap-1.5", children: [_jsx("span", { className: "size-1.5 animate-pulse rounded-full bg-positive", "aria-hidden": true }), words.streaming] })), status === "generating" && !thinking && _jsx(Shimmer, { children: words.thinking }), status === "cancelled" && _jsx("span", { children: words.stopped }), timestamp && _jsx("span", { className: "hidden tabular-nums sm:inline", children: timestamp })] })] }));
};
/* ========================================================================== */
/*  Thinking (ioiti-ui's own)                                                 */
/* ========================================================================== */
// Three dots rising and fading in turn while it works; reduced, they only fade.
function Dots() {
    const reduce = useReducedMotionConfig();
    return (_jsx("span", { "aria-hidden": true, className: "flex h-5 items-center gap-[3px] text-muted-foreground accent:text-brand", children: [0, 1, 2].map((i) => (_jsx(motion.span, { className: "block size-[5px] rounded-full bg-current", animate: reduce ? { opacity: [0.35, 1, 0.35] } : { opacity: [0.35, 1, 0.35], y: [0, -3, 0] }, transition: { ...motionTransitions.easeSoft, repeat: Infinity, duration: 1.2, delay: i * 0.16 } }, i))) }));
}
function millisOf(value) {
    if (value === undefined)
        return null;
    const time = value instanceof Date ? value.getTime() : typeof value === "number" ? value : Date.parse(value);
    return Number.isFinite(time) ? time : null;
}
// The line shown: the same text where it still is, else the same place (a sentence growing as it streams).
function placeOf(shown, lines) {
    const found = shown.text === null ? -1 : lines.indexOf(shown.text);
    return found >= 0 ? found : Math.min(shown.index, Math.max(0, lines.length - 1));
}
/**
 * What an assistant is doing while nothing of its answer is written: dots rising in turn, what it does now under
 * a shimmer, the time it has taken, and under them what it is about, a line at a time (held while the pointer is
 * on it). Only what it does is read out as it changes, never a line turning or a second passing.
 */
export const AIResponseThinking = ({ label, lines = [], since, interval = 4, className }) => {
    const reduce = useReducedMotionConfig();
    // ioiti-ui: the time it has taken as the provider's locale writes it, in its words.
    const { formatSpan } = useFormat();
    const now = useNow(1000);
    const started = millisOf(since);
    const [shown, setShown] = useState({ index: 0, text: null });
    const [held, setHeld] = useState(false);
    const latest = useRef(lines);
    useEffect(() => {
        latest.current = lines;
    });
    const turns = lines.length > 1 && !held;
    // The next line every `interval`, read from the lines then: lines rewritten as they stream do not hold it back.
    useEffect(() => {
        if (!turns)
            return;
        const timer = setInterval(() => {
            setShown((before) => {
                const all = latest.current;
                if (all.length === 0)
                    return before;
                const index = (placeOf(before, all) + 1) % all.length;
                return { index, text: all[index] };
            });
        }, interval * 1000);
        return () => clearInterval(timer);
    }, [turns, interval]);
    const place = placeOf(shown, lines);
    const line = lines[place];
    return (_jsxs("div", { className: cx("grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2.5 gap-y-1 pt-5 pb-2", className), children: [_jsx(Dots, {}), _jsxs("div", { className: "flex min-w-0 items-baseline gap-2 text-sm tracking-[-0.01em]", children: [_jsx("span", { role: "status", className: "min-w-0 truncate font-medium", children: _jsx(Shimmer, { children: label }) }), started !== null && (_jsx("span", { className: `shrink-0 text-xs tabular-nums ${muted}`, children: formatSpan((now - started) / 1000) }))] }), line !== undefined && (_jsx("div", { className: "relative col-start-2 h-[3em] text-xs leading-[1.5]", onPointerEnter: () => setHeld(true), onPointerLeave: () => setHeld(false), children: _jsx(AnimatePresence, { initial: false, children: _jsx(motion.p, { className: `absolute inset-x-0 top-0 line-clamp-2 break-words ${muted}`, initial: reduce ? { opacity: 0 } : { opacity: 0, y: 4 }, animate: { opacity: 1, y: 0, transition: motionTransitions.easeSoft }, exit: reduce ? { opacity: 0, transition: motionTransitions.easeExit } : { opacity: 0, y: -4, transition: motionTransitions.easeExit }, children: line }, place) }) }))] }));
};
export const AIResponseContent = (props) => {
    const { content, status } = useAIResponseContext();
    // ioiti-ui: what it was doing gives way to its first words, an answer to an error, the two crossing in one place.
    const shown = status === "generating" && !content ? "waiting" : status === "error" ? "error" : content ? "content" : "idle";
    return (_jsx("div", { className: "relative min-w-0", children: _jsx(CrossFade, { of: shown, className: "min-w-0", children: _jsx(ResponseBody, { ...props, content: content, status: status }) }) }));
};
/** ioiti-ui: the content and its state given, not read: what leaves goes on showing what it showed. */
const ResponseBody = ({ className, content, status }) => {
    const { onRegenerate, thinking } = useAIResponseContext();
    const reduce = useReducedMotionConfig();
    // ioiti-ui: its words in the provider's language.
    const words = useMessages().ai;
    const blocks = useMemo(() => parseMarkdown(content), [content]);
    const streaming = status === "streaming";
    if (status === "generating" && !content) {
        // ioiti-ui: what it is doing, when given, in place of a skeleton.
        if (thinking)
            return _jsx(AIResponseThinking, { ...thinking });
        return (_jsx("div", { className: "space-y-2.5 py-5", role: "status", "aria-label": words.generating, children: ["w-3/4", "w-11/12", "w-1/2"].map((w, i) => (_jsx(motion.div, { className: `h-2.5 rounded-full bg-surface-hover ${w}`, animate: reduce ? undefined : { opacity: [0.5, 1, 0.5] }, transition: reduce ? undefined : { ...motionTransitions.easeSoft, repeat: Infinity, duration: 1.6, delay: i * 0.15 } }, i))) }));
    }
    if (status === "error") {
        return (_jsxs("div", { role: "alert", className: "my-5 flex items-start gap-3 rounded-xl bg-negative/5 p-4 ring-1 ring-negative/30 dark:bg-negative/10", children: [_jsx(CircleAlert, { "aria-hidden": true, className: "mt-0.5 size-4 shrink-0 text-negative" }), _jsxs("div", { className: "min-w-0 flex-1 text-sm leading-relaxed", children: [_jsx("p", { className: "font-medium text-foreground", children: words.unfinished }), _jsx("p", { className: `mt-0.5 break-words ${muted}`, children: content || words.unfinishedReason }), onRegenerate && (_jsx("button", { type: "button", onClick: onRegenerate, className: "mt-2 cursor-pointer rounded-md text-sm font-medium text-foreground underline decoration-border underline-offset-2", children: words.tryAgain }))] })] }));
    }
    if (!content) {
        return _jsx("p", { className: `py-8 text-center text-sm ${muted}`, children: words.idle });
    }
    const lastIdx = blocks.length - 1;
    const caretAt = (idx) => streaming && idx === lastIdx;
    const enter = streaming && !reduce ? { opacity: 0, y: 5 } : false;
    return (_jsxs("div", { "aria-live": streaming ? "polite" : "off", "aria-busy": streaming, className: cx("min-w-0 space-y-4 py-5 text-sm leading-[1.7] tracking-[-0.003em] text-foreground", className), children: [blocks.map((b, idx) => {
                const key = `${idx}-${b.type}`;
                const caret = caretAt(idx) ? _jsx(Caret, {}) : null;
                const wrap = (node) => (_jsx(motion.div, { className: "min-w-0", initial: enter, animate: { opacity: 1, y: 0 }, transition: EASE_OUT, children: node }, key));
                switch (b.type) {
                    case "heading": {
                        const size = { 1: "text-lg", 2: "text-base", 3: "text-sm", 4: "text-sm" }[b.level];
                        return wrap(_jsxs("h3", { className: `${size} pt-2 font-semibold leading-snug tracking-[-0.02em] text-foreground`, children: [_jsx(Written, { text: b.text }), caret] }));
                    }
                    case "paragraph":
                        return wrap(_jsxs("p", { className: "break-words", children: [_jsx(Written, { text: b.text }), caret] }));
                    case "code":
                        // ioiti-ui: the package's code block, which scrolls a long line in itself.
                        return wrap(_jsx(CodeBlock, { code: b.code, language: LANGUAGES[b.lang.toLowerCase()] ?? "text", label: b.lang || words.plainText, className: "my-4" }));
                    case "list": {
                        const Tag = b.ordered ? "ol" : "ul";
                        return wrap(_jsx(Tag, { className: cx("space-y-1.5 pl-5 marker:text-muted-foreground", b.ordered ? "list-decimal marker:tabular-nums" : "list-disc"), children: _jsx(WrittenItems, { items: b.items, caret: caret }) }));
                    }
                    case "quote":
                        return wrap(_jsxs("blockquote", { className: "border-l-2 border-border pl-4 text-muted-foreground", children: [_jsx(Written, { text: b.text }), caret] }));
                    case "hr":
                        return wrap(_jsx("hr", { className: "border-border" }));
                    case "table":
                        return wrap(_jsx(TableFrame, { children: _jsxs("table", { className: "w-full min-w-[320px] border-collapse text-left text-sm", children: [_jsx("thead", { children: _jsx("tr", { className: `${wash} text-xs font-medium ${muted}`, children: b.headers.map((h, j) => (_jsx("th", { scope: "col", className: "px-3.5 py-2.5 font-medium", children: renderInline(h) }, j))) }) }), _jsx("tbody", { className: "divide-y divide-border/40", children: b.rows.map((row, r) => (_jsx("tr", { children: row.map((cell, c) => (_jsx("td", { className: "px-3.5 py-2.5 text-foreground", children: renderInline(cell) }, c))) }, r))) })] }) }));
                }
            }), streaming && blocks[lastIdx]?.type !== undefined && ["code", "table", "hr"].includes(blocks[lastIdx].type) && _jsx(Caret, {})] }));
};
export const AIResponseSources = ({ sources: propSources, title, defaultExpanded = false, className, }) => {
    const { sources: ctx } = useAIResponseContext();
    const AppLink = useLinkComponent();
    // ioiti-ui: its words in the provider's language, its title given over them; its numbers in its locale.
    const words = useMessages().ai;
    const { formatNumber } = useFormat();
    const sources = propSources ?? ctx;
    const [open, setOpen] = useState(defaultExpanded);
    if (!sources?.length)
        return null;
    return (_jsxs("div", { className: cx("pt-2", className), children: [_jsxs("button", { type: "button", onClick: () => setOpen((v) => !v), "aria-expanded": open, className: "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg pr-2 text-sm text-muted-foreground transition-colors duration-150 [@media(hover:hover)]:hover:text-foreground", children: [_jsx(ChevronDown, { "aria-hidden": true, className: cx("size-3.5", CHEVRON, open && "rotate-180") }), title ?? words.sources, _jsx("span", { className: "tabular-nums text-muted-foreground", children: formatNumber(sources.length) })] }), _jsx(AnimatePresence, { initial: false, children: open && (_jsx(motion.ul
                // ioiti-ui: it unfolds as every part does (motion-recipes.ts).
                , { ...motionEntrances.fold(), className: "overflow-hidden", children: sources.map((s, i) => {
                        const href = safeHref(s.url);
                        const host = href ? hostOf(href, words.emailHost) : "";
                        const inner = (_jsxs(_Fragment, { children: [_jsx("span", { className: "mt-px w-4 shrink-0 text-right text-[11px] tabular-nums text-muted-foreground", children: formatNumber(i + 1) }), _jsxs("span", { className: "min-w-0 flex-1", children: [_jsxs("span", { className: "flex items-baseline gap-2", children: [_jsx("span", { className: "truncate text-sm font-medium text-foreground", children: s.title }), host && _jsx("span", { className: "shrink-0 text-xs text-muted-foreground", children: host })] }), s.snippet && _jsx("span", { className: `mt-0.5 line-clamp-1 block text-xs ${muted}`, children: s.snippet })] }), href && isExternal(href) && _jsx(ArrowUpRight, { "aria-hidden": true, className: "mt-0.5 size-3 shrink-0 text-muted-foreground" })] }));
                        const row = "flex items-start gap-3 rounded-lg px-2.5 py-2";
                        const linkRow = `${row} transition-colors duration-150 [@media(hover:hover)]:hover:bg-surface-hover`;
                        return (_jsx("li", { children: href && isExternal(href) ? (_jsx(Hint, { content: href, children: _jsx("a", { href: href, target: "_blank", rel: "noopener noreferrer nofollow ugc", referrerPolicy: "no-referrer", className: linkRow, children: inner }) })) : href ? (_jsx(AppLink, { href: href, className: linkRow, children: inner })) : s.url ? (_jsx(Hint, { content: words.linkBlocked, wrap: true, className: "flex w-full", children: _jsx("div", { className: cx(row, "w-full"), children: inner }) })) : (_jsx("div", { className: row, children: inner })) }, s.id ?? i));
                    }) })) })] }));
};
// ioiti-ui: the design's tones, a value for each theme.
const DOT = { success: "bg-positive", running: "animate-pulse bg-warning", error: "bg-negative" };
export const AIResponseToolsSummary = ({ toolCount, tools = [], onToggleDetails, className, }) => {
    const [open, setOpen] = useState(false);
    // ioiti-ui: its words in the provider's language, the tools counted as it counts them ("Used 1 tool").
    const words = useMessages().ai;
    const said = { success: words.toolSuccess, running: words.toolRunning, error: words.toolError };
    if (toolCount <= 0)
        return null;
    return (_jsxs("div", { className: cx("pt-1", className), children: [_jsxs("button", { type: "button", "aria-expanded": open, onClick: () => {
                    setOpen((v) => !v);
                    onToggleDetails?.();
                }, className: `inline-flex h-8 items-center gap-2 rounded-full bg-surface-hover pl-3 pr-2.5 text-sm text-muted-foreground ${hair} duration-150 ${PRESSABLE} [@media(hover:hover)]:hover:text-foreground`, children: [_jsx(Wrench, { "aria-hidden": true, className: "size-3" }), words.toolsUsed(toolCount), _jsx(ChevronDown, { "aria-hidden": true, className: cx("size-3", CHEVRON, open && "rotate-180") })] }), _jsx(AnimatePresence, { initial: false, children: open && tools.length > 0 && (_jsx(motion.ul, { ...motionEntrances.fold(), className: "overflow-hidden", children: tools.map((t, i) => (_jsxs("li", { className: "flex items-center justify-between gap-3 px-1 py-1.5 text-[13px]", children: [_jsxs("span", { className: "flex min-w-0 items-center gap-2.5", children: [_jsx("span", { className: cx("size-1.5 shrink-0 rounded-full", DOT[t.status ?? "success"]), "aria-hidden": true }), _jsx("span", { className: "truncate font-mono text-foreground", children: t.name }), _jsx("span", { className: "sr-only", children: said[t.status ?? "success"] })] }), t.duration && _jsx("span", { className: "shrink-0 tabular-nums text-muted-foreground", children: t.duration })] }, i))) })) })] }));
};
export const AIResponseActions = ({ className }) => {
    const { copied, copyContent, onRegenerate, onFeedback, feedback, status, content } = useAIResponseContext();
    // ioiti-ui: its hints and names in the provider's language.
    const words = useMessages().ai;
    const copiedOnce = useChanged(copied);
    const busy = status === "streaming" || status === "generating";
    const chosen = "bg-surface-hover !text-foreground";
    // ioiti-ui: nothing to copy, regenerate or judge before its first word.
    if (status === "generating" && !content)
        return null;
    // ioiti-ui: each title a hint (a disabled button's on its focusable wrapper); feedback only when it goes somewhere.
    return (_jsxs("div", { className: cx("-ml-2 flex items-center gap-0.5 pt-3", className), children: [_jsx(Hint, { content: copied ? words.copied : words.copy, children: _jsx("button", { type: "button", onClick: copyContent, className: iconBtn, "aria-label": copied ? words.responseCopied : words.copyResponse, children: copied ? (_jsx(Check, { "aria-hidden": true, className: cx("size-[15px] text-positive", FADES_IN) })) : (_jsx(Copy, { "aria-hidden": true, className: cx("size-[15px]", copiedOnce && FADES_IN) })) }) }), onRegenerate && (_jsx(Hint, { content: words.regenerate, wrap: busy, children: _jsx("button", { type: "button", onClick: onRegenerate, disabled: busy, className: iconBtn, "aria-label": words.regenerateResponse, children: _jsx(RotateCcw, { "aria-hidden": true, className: cx("size-[15px]", busy && "motion-safe:animate-spin") }) }) })), onFeedback && (_jsxs(_Fragment, { children: [_jsx("span", { className: "mx-1 h-4 w-px bg-border", "aria-hidden": true }), _jsx(Hint, { content: words.goodResponse, children: _jsx("button", { type: "button", onClick: () => onFeedback("like"), "aria-pressed": feedback === "like", "aria-label": words.goodResponse, className: cx(iconBtn, feedback === "like" && chosen), children: _jsx(ThumbsUp, { "aria-hidden": true, className: "size-[15px]" }) }) }), _jsx(Hint, { content: words.poorResponse, children: _jsx("button", { type: "button", onClick: () => onFeedback("dislike"), "aria-pressed": feedback === "dislike", "aria-label": words.poorResponse, className: cx(iconBtn, feedback === "dislike" && chosen), children: _jsx(ThumbsDown, { "aria-hidden": true, className: "size-[15px]" }) }) })] }))] }));
};
export const AIResponse = ({ content = "", status = "complete", modelName, sources = [], onRegenerate, onFeedback, feedback: given = null, thinking, className, children, }) => {
    const { copied, copy } = useCopy();
    // ioiti-ui: named in the provider's language.
    const words = useMessages().ai;
    const [feedback, setFeedback] = useState(given);
    useEffect(() => setFeedback(given), [given]);
    const value = {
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
    return (_jsx(AIResponseContext.Provider, { value: value, children: _jsx("article", { "aria-label": words.response, "aria-busy": status === "streaming" || status === "generating", 
            // ioiti-ui: a section, as a Panel (its border, its surface, no shadow), glass under the glass material.
            className: cx(SECTION, "w-full min-w-0 p-4 text-foreground antialiased sm:p-6", className), children: children ?? (_jsxs(_Fragment, { children: [_jsx(AIResponseHeader, {}), _jsx(AIResponseContent, {}), _jsx(Unfold, { children: sources.length > 0 && _jsx(AIResponseSources, {}) }), _jsx(Unfold, { children: !(status === "generating" && !content) && _jsx(AIResponseActions, {}) })] })) }) }));
};
