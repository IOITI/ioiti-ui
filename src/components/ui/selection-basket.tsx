'use client';

import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trash2,
  Share2,
  Download,
  FolderInput,
  X
} from 'lucide-react';
import { STICKS_AT_FOOT, useSticksAtFoot } from '../../lib/foot.js';
import { cn } from '../../lib/utils.js';
import { motionEntrances } from '../../lib/motion-recipes.js';
import { CLOSE_SM, PRESSABLE, TONE_LINE, TONE_SOFT, TOAST } from '../../lib/recipes.js';
import { useLinkComponent } from '../link-context.js';
// ioiti-ui: its words in the provider's language (`table`), its count in its locale.
import { useFormat, useMessages } from '../locale-context.js';
import type { BoundMessages } from '../locale-context.js';
// ioiti-ui: the toasts stand above it.
import { useUnderToasts } from '../toast-context.js';
// ioiti-ui: the tooltip by the name of its role (Tooltip, EasyUI's DirectionalTooltip).
import { Tooltip } from './directional-tooltip.js';
import { Hint } from '../Hint.js';
import { Count } from '../Count.js';

export interface SelectionActionItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  variant?: 'default' | 'danger' | 'primary';
  onClick?: () => void;
  /** ioiti-ui: where it leads, when it leads to another page: a link, drawn by `linkComponent`. */
  href?: string;
  /** ioiti-ui: not possible for the selection now; `title` says why, in a tooltip (hover, focus, tap). */
  disabled?: boolean;
  title?: string;
}

export interface SelectionBasketProps {
  /** Count of selected items */
  selectedCount: number;
  /** Total count of all items (for select all calculation) */
  totalCount?: number;
  /**
   * Position mode: 'fixed' attaches to browser viewport, 'contained' / 'inline' stays within parent container.
   * ioiti-ui: 'sticky' stays at the bottom of the screen while its list is on it, and rests under the list past it.
   */
  mode?: 'fixed' | 'contained' | 'inline' | 'sticky';
  /**
   * Custom actions list.
   * ioiti-ui: by default, Export, Move to Folder, Share and Delete, in the provider's language.
   */
  actions?: SelectionActionItem[];
  /** Callback to clear all selections */
  onClearSelection?: () => void;
  /** Callback to select all items */
  onSelectAll?: () => void;
  /** ioiti-ui: whether every item that can be is selected (EasyUI compares the counts, wrong once a search hides some). */
  allSelected?: boolean;
  /**
   * ioiti-ui: what an item is, one and several ("file", "files"), in the application's language; without it, "item
   * selected" and "items selected" in the provider's.
   */
  noun?: [string, string];
  /** ioiti-ui: what draws an action that has an `href`; the application's link (LinkProvider) by default. */
  linkComponent?: React.ElementType;
  /** Custom class name */
  className?: string;
}

// ioiti-ui: their words the provider's language's.
const defaultActions = (words: BoundMessages['table']): SelectionActionItem[] => [
  { id: 'export', label: words.exportAction, icon: <Download className="size-3.5" /> },
  { id: 'move', label: words.moveAction, icon: <FolderInput className="size-3.5" /> },
  { id: 'share', label: words.shareAction, icon: <Share2 className="size-3.5" /> },
  { id: 'delete', label: words.deleteAction, icon: <Trash2 className="size-3.5" />, variant: 'danger' },
];

export const SelectionBasket: React.FC<SelectionBasketProps> = ({
  selectedCount,
  totalCount,
  mode = 'fixed',
  actions: givenActions,
  onClearSelection,
  onSelectAll,
  allSelected,
  noun,
  linkComponent,
  className,
}) => {
  // ioiti-ui: the application's link (LinkProvider) unless one is given.
  const LinkComponent = useLinkComponent(linkComponent);
  // ioiti-ui: its words in the provider's language, its own props given over them; its count in its locale.
  const words = useMessages().table;
  const { formatNumber } = useFormat();
  const actions = givenActions ?? defaultActions(words);
  const isVisible = selectedCount > 0;
  // ioiti-ui: at the foot of the window or of the page, the toasts stand above it: one would hide what can be done with
  // the selection.
  const bar = useRef<HTMLDivElement>(null);
  useSticksAtFoot(bar, isVisible && mode === 'sticky');
  useUnderToasts(bar, isVisible && (mode === 'fixed' || mode === 'sticky'));
  const isAllSelected = allSelected ?? (totalCount !== undefined && selectedCount === totalCount && totalCount > 0);

  const wrapperClass =
    mode === 'fixed'
      ? // ioiti-ui: above the bar of a phone, where the shell has one (AppShell's `phoneBar`).
        'fixed bottom-[calc(var(--phone-bar-room,0px)+1.5rem)] left-1/2 -translate-x-1/2 z-40 max-w-[95vw]'
      : mode === 'contained'
      ? 'absolute bottom-3 left-1/2 -translate-x-1/2 z-30 max-w-[95%]'
      : mode === 'sticky'
      ? // ioiti-ui: above that bar too, where the window scrolls the page.
        cn(STICKS_AT_FOOT, 'mx-auto w-fit max-w-full z-30')
      : // ioiti-ui: no wider than its container either, its bar scrolling inside (a phone).
        'relative mt-4 mx-auto w-fit max-w-full z-20';

  // ioiti-ui: the design's tokens, its recipes (recipes.ts) for the bar, its tones and its close.
  return (
    <AnimatePresence>
      {isVisible && (
        <div ref={bar} className={cn('pointer-events-none font-sans select-none', wrapperClass)}>
          <motion.div
            // ioiti-ui: from the edge it leaves by, as every toast and bar (motion-recipes.ts).
            {...motionEntrances.bar('bottom')}
            className={cn(
              // ioiti-ui: a bar that floats over the page, a toast's surface (TOAST), its own padding round its
              // buttons; glass under the glass material (glass-float).
              TOAST,
              'pointer-events-auto relative flex items-center gap-2 sm:gap-3 p-1.5 sm:p-2 overflow-x-auto max-w-full',
              className
            )}
            role="toolbar"
            aria-label={words.basketToolbar}
          >
            {/* Selected Count Indicator */}
            <div className="flex items-center gap-2 pl-3 pr-2 py-1 border-r border-border shrink-0">
              {/* ioiti-ui: the count, and the primary action below, in the accent (accent:). */}
              <span className="min-w-5 h-5 px-1 rounded-full bg-primary text-primary-foreground accent:bg-brand accent:text-brand-foreground data-gliding:overflow-hidden text-[11px] font-semibold font-mono tabular-nums flex items-center justify-center">
                <Count>{formatNumber(selectedCount)}</Count>
              </span>
              {/* ioiti-ui: the noun given, or the provider's, agreeing with the count as its language does. */}
              <span className="text-sm font-medium text-foreground whitespace-nowrap">
                {noun ? words.basketSelectedNoun({ count: selectedCount, noun }) : words.basketSelected(selectedCount)}
              </span>

              {/* Select all toggle */}
              {onSelectAll && totalCount && (
                <button
                  type="button"
                  onClick={onSelectAll}
                  className="text-xs font-mono text-muted-foreground hover:text-foreground transition-colors ml-1 underline underline-offset-2 cursor-pointer"
                >
                  {isAllSelected ? words.basketSelectNone : words.basketSelectAll(totalCount)}
                </button>
              )}
            </div>

            {/* Action Buttons (the bar itself scrolls on narrow screens: ioiti-ui, so that no focus ring is cut) */}
            <div className="flex items-center gap-1.5 shrink-0 py-0.5">
              {actions.map((action) => {
                const isDanger = action.variant === 'danger';
                const isPrimary = action.variant === 'primary';
                // ioiti-ui: Button's looks: the negative tone soft at rest and filled under the pointer (not when it is
                // disabled), ink, or a raised control.
                const classes = cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-[color,background-color,border-color,opacity,scale] focus-ring whitespace-nowrap',
                  PRESSABLE,
                  isDanger
                    ? cn(TONE_SOFT.negative, 'border', TONE_LINE.negative, 'not-disabled:hover:bg-negative dark:not-disabled:hover:bg-negative not-disabled:hover:text-background')
                    : isPrimary
                    ? 'bg-primary text-primary-foreground not-disabled:hover:opacity-90 accent:bg-brand accent:hover:bg-brand/90 accent:text-brand-foreground'
                    : 'bg-surface hover:bg-surface-hover border border-border hover:border-border-hover text-text-secondary hover:text-foreground'
                );
                const content = (
                  <>
                    {action.icon}
                    <span>{action.label}</span>
                  </>
                );

                // ioiti-ui: what leads to another page is a link (a click with ⌘ or Ctrl opens it in another tab).
                const control =
                  action.href !== undefined && !action.disabled ? (
                    <LinkComponent href={action.href} onClick={action.onClick} className={classes}>
                      {content}
                    </LinkComponent>
                  ) : (
                    <button type="button" onClick={action.onClick} disabled={action.disabled} className={classes}>
                      {content}
                    </button>
                  );
                if (!action.title) return <React.Fragment key={action.id}>{control}</React.Fragment>;
                // ioiti-ui: a disabled control takes neither focus nor pointer: a wrapper takes them for its tooltip.
                return (
                  <Tooltip key={action.id} content={action.title} side="top">
                    {action.disabled ? (
                      <span tabIndex={0} className="inline-flex rounded-lg [&>:disabled]:pointer-events-none">
                        {control}
                      </span>
                    ) : (
                      control
                    )}
                  </Tooltip>
                );
              })}
            </div>

            {/* Clear selection close button */}
            {/* ioiti-ui: what it does in a Hint, shown on hover, keyboard focus and a tap, not a title; in the provider's
                language. */}
            {onClearSelection && (
              <Hint content={words.basketClear}>
              <button
                type="button"
                onClick={onClearSelection}
                className={cn(CLOSE_SM, 'ml-1 focus-ring')}
                aria-label={words.basketClear}
              >
                <X />
              </button>
              </Hint>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
