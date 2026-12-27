'use client';

import React, { useState, createContext, useContext, useId, useRef } from 'react';
// ioiti-ui: useReducedMotionConfig for what MotionConfig does not reduce (a caret's blink).
import { motion, AnimatePresence, useReducedMotionConfig } from 'framer-motion';
import {
  Check,
  RotateCw,
  AlertCircle,
  Pause,
  ChevronDown,
} from 'lucide-react';
import { useChanged } from '../../lib/changed.js';
import { useControllableState } from '../../lib/controllable.js';
import { motionEntrances } from '../../lib/motion-recipes.js';
import { motionTransitions } from '../../lib/motion-tokens.js';
import { cn } from '../../lib/utils.js';
import { CHEVRON, FADES_IN, SECTION } from '../../lib/recipes.js';
import { useScrollRegion } from '../../lib/scroll-region.js';
// ioiti-ui: its words in the provider's language.
import { DrawnCheck } from '../DrawnCheck.js';
import { useMessages } from '../locale-context.js';
import { Room } from '../Room.js';

// =============================================================================
// TYPES & INTERFACES
// =============================================================================

export type ActivityType =
  | 'thinking'
  | 'searching'
  | 'reading'
  | 'writing'
  | 'tool_execution'
  | 'api_request'
  | 'database_query'
  | 'code_execution'
  | 'completed'
  | 'failed'
  | 'cancelled';

export type ActivityStatus = 'pending' | 'running' | 'success' | 'error' | 'cancelled';

export interface AgentActivityItemData {
  id: string;
  /**
   * ioiti-ui: a note is the agent's words between its steps (what it thought, what it does next): drawn as text
   * under the steps before it, never as a step of the timeline. A step unless said.
   */
  kind?: 'step' | 'note';
  type: ActivityType;
  title: string;
  description?: string;
  status: ActivityStatus;
  /** ioiti-ui: the status in words, beside the time it took: never told by the icon's colour alone. */
  statusLabel?: string;
  duration?: string;
  /** ioiti-ui: shown before the duration (EasyUI's item had it and never showed it). */
  timestamp?: string;
  metadata?: Record<string, any>;
  details?: {
    input?: string | Record<string, any>;
    output?: string | Record<string, any>;
    codeSnippet?: string;
    language?: string;
  };
}

export interface AgentActivityContextValue {
  activities: AgentActivityItemData[];
  isRunning?: boolean;
  /** ioiti-ui: the names of an item's input and output ("Asked" and "Answer" by default). */
  inputLabel: string;
  outputLabel: string;
  /** ioiti-ui: in the header, in place of "N of M done" ("Not started" with no step). */
  summary?: string;
  /** ioiti-ui: the name of a group of notes, said to screen readers. */
  notesLabel: string;
  /** ioiti-ui: whether its steps fold under its header, whether they are shown, and where. */
  collapsible: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  bodyId: string;
  expandedIds: Set<string>;
  toggleExpand: (id: string) => void;
  expandAll: () => void;
  collapseAll: () => void;
  accentColor?: string;
}

const AgentActivityContext = createContext<AgentActivityContextValue | null>(null);

export function useAgentActivity() {
  const ctx = useContext(AgentActivityContext);
  if (!ctx) {
    throw new Error('AgentActivity compound subcomponents must be used within <AgentActivity>');
  }
  return ctx;
}

// =============================================================================
// HELPER: TYPE & STATUS ICONS (MINIMALIST & REFINED)
// =============================================================================

export function getActivityIcon(_type: ActivityType, status: ActivityStatus): React.ReactNode {
  if (status === 'running') {
    return <RotateCw className="size-3 animate-spin text-foreground" />;
  }
  if (status === 'error') {
    return <AlertCircle className="size-3.5 text-negative" />;
  }
  if (status === 'cancelled') {
    return <Pause className="size-3 text-muted-foreground" />;
  }
  if (status === 'success') {
    return <Check className="size-3 text-positive" />;
  }

  // Pending / default: clean minimal point
  return <div className="size-1.5 rounded-full bg-border" />;
}

// =============================================================================
// SUB-COMPONENTS (MINIMALIST, SPATIOUS, GEIST TYPOGRAPHY)
// =============================================================================

export interface AgentActivityHeaderProps {
  /** ioiti-ui: "Activity" in the provider's language by default. */
  title?: string;
  agentName?: string;
  showControls?: boolean;
  className?: string;
}

export const AgentActivityHeader: React.FC<AgentActivityHeaderProps> = ({
  title,
  agentName,
  showControls = true,
  className,
}) => {
  const { activities, isRunning, expandAll, collapseAll, summary, collapsible, open, setOpen, bodyId } = useAgentActivity();
  // ioiti-ui: its words in the provider's language, its title given over them; its steps counted in its locale.
  const words = useMessages().ai;
  // ioiti-ui: the steps alone are counted: a note is no step.
  const steps = activities.filter((a) => (a.kind ?? 'step') === 'step');
  const completedCount = steps.filter((a) => a.status === 'success').length;
  const shown = !collapsible || open;
  // ioiti-ui: what folds is opened by its header (in its heading, as a disclosure is): spans, a button's content.
  const Title = collapsible ? 'span' : 'h3';

  const said = (
    <>
      <span className="flex items-center gap-1.5 sm:gap-2 min-w-0">
        <Title className="text-sm font-semibold text-foreground tracking-tight truncate">
          {title ?? words.activityTitle}
        </Title>
        {agentName && (
          <span className="text-xs text-muted-foreground font-normal truncate">
            — {agentName}
          </span>
        )}
      </span>

      <span className="size-1 rounded-full bg-border shrink-0 hidden sm:inline-block" />

      <span className="flex items-center gap-1.5 text-xs text-muted-foreground font-normal">
        {isRunning ? (
          <span className="flex items-center gap-1.5 text-foreground">
            <span className="size-1.5 rounded-full bg-positive animate-pulse" />
            {words.activityRunning}
          </span>
        ) : (
          <span>
            {/* ioiti-ui: "N of M done"; with no step yet, not "0 of 0". */}
            {summary ?? (steps.length ? words.stepsDone({ done: completedCount, count: steps.length }) : words.notStarted)}
          </span>
        )}
      </span>
    </>
  );
  const line = 'flex items-center gap-2 sm:gap-3 min-w-0 flex-wrap sm:flex-nowrap';

  return (
    <div
      className={cn(
        'px-4 py-3.5 sm:px-8 sm:py-5 border-b border-border/60 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-4 select-none',
        // ioiti-ui: folded, nothing under it to set apart (the line kept, so that nothing moves).
        !shown && 'border-b-transparent',
        className
      )}
    >
      {collapsible ? (
        <h3 className="min-w-0">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls={open ? bodyId : undefined}
            className={cn(line, 'group/fold max-w-full rounded-md text-left cursor-pointer')}
          >
            <span className="shrink-0 text-muted-foreground group-hover/fold:text-foreground transition-colors">
              <ChevronDown className={cn('size-4', CHEVRON, !open && '-rotate-90')} />
            </span>
            {said}
          </button>
        </h3>
      ) : (
        <div className={line}>{said}</div>
      )}

      {showControls && shown && (
        <div className="flex items-center gap-2.5 sm:gap-3 text-xs text-muted-foreground font-normal shrink-0 ml-auto sm:ml-0">
          <button
            type="button"
            onClick={expandAll}
            className="hover:text-foreground transition-colors cursor-pointer py-1"
          >
            {words.expandAll}
          </button>
          <span className="text-border/80">/</span>
          <button
            type="button"
            onClick={collapseAll}
            className="hover:text-foreground transition-colors cursor-pointer py-1"
          >
            {words.collapseAll}
          </button>
        </div>
      )}
    </div>
  );
};

export interface AgentActivityItemProps {
  activity: AgentActivityItemData;
  isLast?: boolean;
  className?: string;
}

export const AgentActivityItem: React.FC<AgentActivityItemProps> = ({
  activity,
  isLast = false,
  className,
}) => {
  const { expandedIds, toggleExpand, inputLabel, outputLabel } = useAgentActivity();
  // ioiti-ui: its words in the provider's language.
  const words = useMessages().ai;
  // ioiti-ui: what is under way in front of the reader ends so: its check drawn, the line to the next step growing to it.
  const moved = useChanged(activity.status);
  const followed = useChanged(isLast);
  const isExpanded = expandedIds.has(activity.id);
  const hasDetails = Boolean(activity.details || activity.metadata);
  const detailsId = useId();
  // ioiti-ui: an item that opens is a button (EasyUI's was a div taking clicks alone): the keyboard opens it too.
  const Header = hasDetails ? 'button' : 'div';

  return (
    // ioiti-ui: no line under the last one, said by the item: by the line (`group-last:`), each layer put in the page had
    // the browser restyle all of it (scripts/check-source.mjs).
    <div className={cn('relative flex items-start gap-3 sm:gap-4 group last:[&>[data-connector]]:hidden', className)}>
      {/* Subtle timeline connector line */}
      {!isLast && (
        <div
          data-connector=""
          className={cn(
            'absolute left-[9px] sm:left-[11px] top-6 bottom-[-20px] w-px bg-border/60',
            followed && 'origin-top motion-safe:transition-[scale] motion-safe:duration-300 motion-safe:ease-soft motion-safe:starting:scale-y-0'
          )}
        />
      )}

      {/* Minimal state indicator */}
      <div className="relative z-10 size-5 sm:size-6 flex items-center justify-center shrink-0 mt-0.5">
        <div
          className={cn(
            'size-4.5 sm:size-5 rounded-full flex items-center justify-center transition-[color,background-color,border-color,box-shadow]',
            activity.status === 'running'
              ? 'bg-surface border border-border ring-2 ring-positive/20'
              : activity.status === 'success'
              ? 'bg-positive/5 dark:bg-positive/10'
              : activity.status === 'error'
              ? 'bg-negative/5 dark:bg-negative/10'
              : 'bg-surface border border-border'
          )}
        >
          {moved && activity.status === 'success' ? (
            <DrawnCheck className="size-3 text-positive" />
          ) : (
            <span key={activity.status} className={cn('grid', moved && FADES_IN)}>
              {getActivityIcon(activity.type, activity.status)}
            </span>
          )}
        </div>
      </div>

      {/* Item Body */}
      <div className="flex-1 min-w-0 pb-4 sm:pb-5">
        <Header
          {...(hasDetails
            ? { type: 'button' as const, onClick: () => toggleExpand(activity.id), 'aria-expanded': isExpanded, 'aria-controls': detailsId }
            : {})}
          className={cn(
            'block w-full text-left select-none transition-colors',
            hasDetails && 'cursor-pointer group/row rounded-md'
          )}
        >
          {/* Title and metadata row */}
          <div className="flex items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={cn(
                  'text-sm tracking-tight transition-colors truncate',
                  activity.status === 'running'
                    ? 'font-medium text-foreground'
                    : 'font-normal text-foreground/90 group-hover/row:text-foreground'
                )}
              >
                {activity.title}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0 text-xs text-muted-foreground tabular-nums">
              {activity.timestamp && <span className="hidden sm:inline">{activity.timestamp}</span>}
              {activity.statusLabel && <span>{activity.statusLabel}</span>}
              {activity.duration && <span>{activity.duration}</span>}
              {hasDetails && (
                <div className="text-muted-foreground group-hover/row:text-foreground transition-colors">
                  <ChevronDown className={cn('size-3.5', CHEVRON, isExpanded && 'rotate-180')} />
                </div>
              )}
            </div>
          </div>

          {/* Optional concise description */}
          {activity.description && (
            <p className="text-xs text-muted-foreground leading-relaxed mt-1 break-words">
              {activity.description}
            </p>
          )}
        </Header>

        {/* Expandable Details Drawer */}
        <AnimatePresence initial={false}>
          {hasDetails && isExpanded && (
            <motion.div
              id={detailsId}
              // ioiti-ui: it unfolds as every part does (motion-recipes.ts), its line and its space in it: on it, they made it
              // open and close by a jump of as much.
              {...motionEntrances.fold()}
              className="overflow-hidden"
            >
              <div className="mt-3 pt-3 pl-3 sm:pl-3.5 border-l border-border/60 space-y-3 font-sans text-xs">
                {/* Input parameters */}
                {activity.details?.input && (
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-muted-foreground">
                      {inputLabel}
                    </div>
                    {/* ioiti-ui: JSON as written, its lines kept. */}
                    <div className="p-2.5 sm:p-3 rounded-lg bg-surface-raised/50 dark:bg-surface-raised/20 border border-border/40 text-foreground text-xs leading-relaxed overflow-x-auto select-text font-mono whitespace-pre-wrap break-words">
                      {typeof activity.details.input === 'string'
                        ? activity.details.input
                        : JSON.stringify(activity.details.input, null, 2)}
                    </div>
                  </div>
                )}

                {/* Code snippet */}
                {activity.details?.codeSnippet && (
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-muted-foreground">
                      {activity.details.language || words.codeSnippet}
                    </div>
                    <CodeSnippet label={activity.details.language || words.codeSnippet}>{activity.details.codeSnippet}</CodeSnippet>
                  </div>
                )}

                {/* Output Result */}
                {activity.details?.output && (
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-muted-foreground">
                      {outputLabel}
                    </div>
                    <div className="p-2.5 sm:p-3 rounded-lg bg-surface-raised/50 dark:bg-surface-raised/20 border border-border/40 text-muted-foreground text-xs leading-relaxed overflow-x-auto select-text whitespace-pre-wrap break-words">
                      {typeof activity.details.output === 'string'
                        ? activity.details.output
                        : JSON.stringify(activity.details.output, null, 2)}
                    </div>
                  </div>
                )}

                {/* Metadata */}
                {activity.metadata && Object.keys(activity.metadata).length > 0 && (
                  <div className="flex flex-wrap gap-1.5 sm:gap-2 pt-1 text-xs text-muted-foreground">
                    {Object.entries(activity.metadata).map(([key, val]) => (
                      <span
                        key={key}
                        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-surface-raised/50 border border-border/40 text-[11px]"
                      >
                        {/* ioiti-ui: a key and its colon, as the provider's language writes them. */}
                        <span className="text-muted-foreground">{words.metadataEntry(key)}</span>
                        <span className="text-foreground font-medium">{String(val)}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// ioiti-ui: code wider than its box, holding no control: a stop of the keyboard, which scrolls it, named by its language
// (src/lib/scroll-region.ts).
function CodeSnippet({ label, children }: { label: string; children: React.ReactNode }) {
  const frame = useRef<HTMLPreElement>(null);
  const region = useScrollRegion(frame, { label });
  return (
    <pre
      ref={frame}
      {...region}
      className="p-2.5 sm:p-3 rounded-lg bg-surface-raised/50 dark:bg-surface-raised/20 border border-border/40 text-foreground text-xs leading-relaxed overflow-x-auto select-text font-mono"
    >
      <code>{children}</code>
    </pre>
  );
}

// ioiti-ui: the caret at the end of a note still being written, still where motion is reduced (as AIResponse's).
function NoteCaret() {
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

export interface AgentActivityNotesProps {
  notes: AgentActivityItemData[];
  className?: string;
}

/**
 * ioiti-ui: notes in a row, drawn together as the agent's words between two stretches of its steps: whole, from
 * the timeline's edge, with no mark, state or line; the first one's time where a step's is; the one still being
 * written (`status: 'running'`) ending with a caret.
 */
export const AgentActivityNotes: React.FC<AgentActivityNotesProps> = ({ notes, className }) => {
  const { notesLabel } = useAgentActivity();
  const time = notes[0]?.timestamp;

  return (
    <div
      role="group"
      aria-label={notesLabel}
      aria-busy={notes.some((note) => note.status === 'running') || undefined}
      className={cn('flex items-start justify-between gap-2.5 sm:gap-3 pb-4 sm:pb-5', className)}
    >
      <div className="min-w-0 flex-1 space-y-2">
        {notes.map((note) => (
          <p
            key={note.id}
            className="text-sm leading-relaxed tracking-tight text-muted-foreground whitespace-pre-line break-words"
          >
            {note.title}
            {note.status === 'running' && <NoteCaret />}
          </p>
        ))}
      </div>
      {time && (
        <span className="hidden sm:inline shrink-0 pt-px text-xs text-muted-foreground tabular-nums">{time}</span>
      )}
    </div>
  );
};

// ioiti-ui: the items in stretches of one kind, in their order: a timeline of steps, a group of notes.
function stretchesOf(activities: AgentActivityItemData[]) {
  const stretches: { kind: 'step' | 'note'; items: AgentActivityItemData[] }[] = [];
  for (const activity of activities) {
    const kind = activity.kind ?? 'step';
    const last = stretches[stretches.length - 1];
    if (last?.kind === kind) last.items.push(activity);
    else stretches.push({ kind, items: [activity] });
  }
  return stretches;
}

export interface AgentActivityTimelineProps {
  className?: string;
}

export const AgentActivityTimeline: React.FC<AgentActivityTimelineProps> = ({ className }) => {
  const { activities, collapsible, open, bodyId } = useAgentActivity();
  // ioiti-ui: its words in the provider's language.
  const words = useMessages().ai;

  // ioiti-ui: each stretch of steps a timeline of its own, its line cut where notes come between them.
  const body =
    activities.length === 0 ? (
      <div className="py-12 text-center text-xs text-muted-foreground font-normal">
        {words.noActivity}
      </div>
    ) : (
      // ioiti-ui: a new step, or a new stretch of them, fades in as the timeline makes room for it.
      <Room className={cn('px-4 sm:px-8 py-4 sm:py-7 space-y-2', className)}>
        {stretchesOf(activities).map((stretch) =>
          stretch.kind === 'note' ? (
            <AgentActivityNotes key={stretch.items[0].id} notes={stretch.items} />
          ) : (
            <Room key={stretch.items[0].id} className="space-y-2">
              {stretch.items.map((activity, index) => (
                <AgentActivityItem
                  key={activity.id}
                  activity={activity}
                  isLast={index === stretch.items.length - 1}
                />
              ))}
            </Room>
          )
        )}
      </Room>
    );

  if (!collapsible) return body;
  // ioiti-ui: folded under its header, as every part folds (motion-recipes.ts).
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          key="body"
          id={bodyId}
          {...motionEntrances.fold()}
          className="overflow-hidden"
        >
          {body}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// =============================================================================
// ROOT COMPOUND COMPONENT & STANDALONE
// =============================================================================

export interface AIAgentActivityProps {
  activities: AgentActivityItemData[];
  isRunning?: boolean;
  /** ioiti-ui: the name of a step's input: "Asked" in the provider's language by default. */
  inputLabel?: string;
  /** ioiti-ui: the name of a step's output: "Answer" in the provider's language by default. */
  outputLabel?: string;
  /** ioiti-ui: in the header, in place of "2 of 3 done" ("Not started" with no step), said in the provider's language. */
  summary?: string;
  /** ioiti-ui: the name of a group of notes, said to screen readers: "Notes" in the provider's language by default. */
  notesLabel?: string;
  /**
   * ioiti-ui: its steps fold under its header, which opens them again: `open` held by the caller (told by
   * `onOpenChange`), or left to it from `defaultOpen` (open).
   */
  collapsible?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** ioiti-ui: "Activity" in the provider's language by default. */
  title?: string;
  agentName?: string;
  accentColor?: string;
  defaultExpandedIds?: string[];
  className?: string;
  children?: React.ReactNode;
}

export const AIAgentActivity: React.FC<AIAgentActivityProps> = ({
  activities = [],
  isRunning = false,
  // ioiti-ui: what was asked and what came back, in the words of the design (EasyUI's "Parameters", "Output Result"),
  // the provider's language's unless given.
  inputLabel,
  outputLabel,
  summary,
  notesLabel,
  collapsible = false,
  open: given,
  defaultOpen = true,
  onOpenChange,
  title,
  agentName,
  accentColor,
  defaultExpandedIds = [],
  className,
  children,
}) => {
  const words = useMessages().ai;
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(defaultExpandedIds));
  const [open, setOpen] = useControllableState(given, defaultOpen, onOpenChange);
  const bodyId = useId();

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => {
    setExpandedIds(new Set(activities.map((a) => a.id)));
  };

  const collapseAll = () => {
    setExpandedIds(new Set());
  };

  const contextValue: AgentActivityContextValue = {
    activities,
    isRunning,
    inputLabel: inputLabel ?? words.inputLabel,
    outputLabel: outputLabel ?? words.outputLabel,
    summary,
    notesLabel: notesLabel ?? words.notesLabel,
    collapsible,
    open,
    setOpen,
    bodyId,
    expandedIds,
    toggleExpand,
    expandAll,
    collapseAll,
    accentColor,
  };

  return (
    <AgentActivityContext.Provider value={contextValue}>
      <div
        style={{
          ...(accentColor ? ({ '--accent-custom': accentColor } as React.CSSProperties) : {}),
        }}
        className={cn(
          // ioiti-ui: glass under the glass material, as a panel.
          SECTION, 'w-full font-sans text-foreground overflow-hidden transition-colors',
          className
        )}
      >
        {children || (
          <>
            <AgentActivityHeader title={title} agentName={agentName} />
            <AgentActivityTimeline />
          </>
        )}
      </div>
    </AgentActivityContext.Provider>
  );
};
