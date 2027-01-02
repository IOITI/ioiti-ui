import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronsUpDown, Plus, X } from 'lucide-react'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, Ref } from 'react'
import { createPortal } from 'react-dom'

import { useAnchoredLayer } from '../lib/anchor.js'
import { useAnnounceWhen } from '../lib/announce.js'
import { useControllableState } from '../lib/controllable.js'
import { dataAttributes } from '../lib/data-attributes.js'
import type { DataAttributes } from '../lib/data-attributes.js'
import { fieldBorder, invalidOf } from '../lib/field-border.js'
import { useGlidingHeight } from '../lib/gliding-height.js'
import { motionEntrances } from '../lib/motion-recipes.js'
import { CLOSE_SM, FADES_IN, FLOATING, MENU_ROW } from '../lib/recipes.js'
import { useForwardedRef } from '../lib/refs.js'
import { cn } from '../lib/utils.js'
import { useFieldControl } from './field-context.js'
import { GlidingGround } from './gliding-ground.js'
import { Hint } from './Hint.js'
import { useFormat, useMessages } from './locale-context.js'
import { RoomItems } from './Room.js'
import { Badge } from './ui/badge.js'

export interface MultiSelectOption {
  value: string
  label: string
  description?: string
  /** The group it is listed under. */
  group?: string
  disabled?: boolean
}

export interface MultiSelectProps extends DataAttributes {
  options: MultiSelectOption[]
  value?: string[]
  defaultValue?: string[]
  onChange?: (value: string[]) => void
  /** Its name for a screen reader, where no `<label htmlFor>` names it. */
  label?: string
  /** Its field's id (the input's), for a `Field htmlFor`; in a FormItem, the item's. */
  id?: string
  /**
   * The name its values are sent under with a form: one each, in the order chosen, a hidden input each with this name;
   * none while nothing is chosen.
   */
  name?: string
  /** What it says while nothing is chosen; the provider's language's by default ("Choose…"). */
  placeholder?: string
  /**
   * What is typed may become a value of its own (a tag): given the text, it gives the option made, or its
   * value. Without it, only the options can be chosen.
   */
  onCreateOption?: (text: string) => MultiSelectOption | string | void
  /** Chips shown before "+N" says how many more. */
  maxChips?: number
  /** At most this many values: past it, the options not chosen cannot be, and the list says why. */
  max?: number
  disabled?: boolean
  error?: boolean
  /** Its name, as `label`. */
  'aria-label'?: string
  /** The id of what names it (and its list): a heading, a label elsewhere. A Field's label names it without it. */
  'aria-labelledby'?: string
  /** Read out with it: what a Field around it says under it (its description, its error). */
  'aria-describedby'?: string
  /** Marked invalid, as a Field with an error marks it: drawn as `error`. */
  'aria-invalid'?: boolean | 'true' | 'false'
  /** What the list says when nothing matches; the provider's language's by default ("Nothing matches"). */
  emptyText?: string
  className?: string
  /** Its field (the input typed into, among the chips), to focus it. */
  ref?: Ref<HTMLInputElement>
}

interface Row {
  option: MultiSelectOption
  /** The option to be made from what is typed. */
  create?: boolean
}

/**
 * Several values from a list, each a chip in the field: customers, tags, countries. Typing filters the
 * list; the arrows move in it and Enter ticks or unticks; Backspace in an empty field removes the last
 * chip. With `onCreateOption`, what is typed becomes a value of its own (a tag). As Elastic UI's combo box. Its words
 * are the provider's language's, its own props given over them.
 */
export function MultiSelect({
  options,
  value,
  defaultValue = [],
  onChange,
  label,
  id,
  name,
  placeholder,
  onCreateOption,
  maxChips,
  max,
  disabled = false,
  error = false,
  emptyText,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': labelledBy,
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
  ref,
  ...rest
}: MultiSelectProps) {
  const words = useMessages().select
  const { formatNumber } = useFormat()
  const ownName = ariaLabel ?? label
  const listId = useId()
  const ownId = useId()
  // Named, described and marked by a Field or a FormItem around it too, its own props first: by its label's words
  // (aria-labelledby), since a label around it would name the first chip's button, and pass that button its clicks.
  const control = useFieldControl({
    id,
    fallbackId: ownId,
    labelledBy,
    named: Boolean(ownName),
    describedBy,
    invalid: invalidOf(error, ariaInvalid),
  })
  const invalid = control.invalid
  const [chosen, setChosen] = useControllableState(value, defaultValue, onChange)
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [active, setActive] = useState(0)
  const fieldRef = useRef<HTMLDivElement | null>(null)
  const [inputRef, setInput] = useForwardedRef<HTMLInputElement>(ref)
  const layerRef = useRef<HTMLDivElement | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const foundRef = useRef<HTMLDivElement>(null)
  useGlidingHeight(scrollRef, foundRef, { on: open })
  const layer = useAnchoredLayer({ open, onClose: () => setOpen(false), triggerRef: fieldRef, layerRef, focus: 'keep', offset: 4 })
  // The list as wide as the field, read as it opens.
  const [width, setWidth] = useState<number>()
  useLayoutEffect(() => {
    if (open) setWidth(fieldRef.current?.offsetWidth)
  }, [open])

  const query = text.trim().toLowerCase()
  const matches = options.filter(
    (option) => !query || option.label.toLowerCase().includes(query) || option.description?.toLowerCase().includes(query),
  )
  const exact = options.some((option) => option.label.toLowerCase() === query)
  const listed: Row[] = [
    ...matches.map((option) => ({ option })),
    ...(onCreateOption && query && !exact ? [{ option: { value: text.trim(), label: text.trim() }, create: true }] : []),
  ]
  // The rows in the order they are drawn: group by group, each group where its first option is, the option to be made in
  // the options without one. The arrows, Home and End go through them as the eye does: in the order of `options`, ↓
  // jumped from a group to another and back where a group's options are apart in it.
  const groupOf = (row: Row) => (row.create ? '' : (row.option.group ?? ''))
  const groups = Array.from(new Set(listed.map(groupOf)))
  const rows = groups.flatMap((group) => listed.filter((row) => groupOf(row) === group))
  const labelOf = (each: string) => options.find((option) => option.value === each)?.label ?? each
  // As many as it takes: what is not chosen yet waits for one to be removed.
  const full = max !== undefined && chosen.length >= max
  const blocked = (row: Row) => !!row.option.disabled || (full && (row.create || !chosen.includes(row.option.value)))
  const at = Math.min(active, Math.max(rows.length - 1, 0))

  // Nothing matches: said beside the list, not in it (a listbox holds options alone), and to a screen reader, which reads
  // the field: once as it comes to be, and again once something has matched in between.
  const nothing = emptyText ?? words.nothingMatches
  const emptyId = `${listId}-empty`
  useAnnounceWhen(open && rows.length === 0, nothing)

  // Full: said above the list, describing each option it holds back (where a screen reader on it hears why it cannot be
  // chosen), and to a screen reader once as it comes to be, as "Nothing matches" is: no live region drawn with its words,
  // which some screen readers miss.
  const fullSaid = max === undefined ? '' : words.atMost(max)
  const fullId = `${listId}-full`
  const heldBack = (row: Row) => full && !row.option.disabled && (!!row.create || !chosen.includes(row.option.value))
  useAnnounceWhen(open && full, fullSaid)

  // The option the arrows are on stays in sight.
  useEffect(() => {
    if (!open) return
    document.getElementById(`${listId}-${at}`)?.scrollIntoView?.({ block: 'nearest' })
  }, [open, at, listId])

  const toggle = (row: Row) => {
    if (blocked(row)) return
    if (row.create) {
      const made = onCreateOption?.(row.option.label)
      const madeValue = typeof made === 'string' ? made : (made?.value ?? row.option.value)
      if (!chosen.includes(madeValue)) setChosen([...chosen, madeValue])
      setText('')
      return
    }
    const each = row.option.value
    setChosen(chosen.includes(each) ? chosen.filter((value) => value !== each) : [...chosen, each])
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (!open) setOpen(true)
      else setActive((at + 1) % Math.max(rows.length, 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) setOpen(true)
      else setActive((at - 1 + rows.length) % Math.max(rows.length, 1))
    } else if ((event.key === 'Home' || event.key === 'End') && open && rows.length > 0) {
      // The list open, the first option or the last, as a Combobox's; closed, the field's own (its caret).
      event.preventDefault()
      setActive(event.key === 'Home' ? 0 : rows.length - 1)
    } else if (event.key === 'Enter') {
      if (!open || rows.length === 0) return
      event.preventDefault()
      toggle(rows[at])
    } else if (event.key === 'Escape') {
      if (open) layer.onTriggerKeyDown(event)
      else if (text) {
        event.stopPropagation()
        setText('')
      }
    } else if (event.key === 'Backspace' && text === '' && chosen.length > 0) {
      setChosen(chosen.slice(0, -1))
    } else if (event.key === 'Tab') {
      setOpen(false)
    }
  }

  const shown = maxChips === undefined ? chosen : chosen.slice(0, maxChips)
  const hidden = chosen.slice(shown.length)

  // Its list named as its field is.
  const named = control.labelledBy ? { 'aria-labelledby': control.labelledBy } : { 'aria-label': ownName }

  return (
    <div {...dataAttributes(rest)} className={cn('relative w-full', className)}>
      <div
        ref={fieldRef}
        onClick={() => inputRef.current?.focus()}
        // The look of the form's Input, chips inside it.
        className={cn(
          // Its text 14px in (px-3.5), as the Input's: the frame's 8px and the input's 6px.
          'relative data-gliding:overflow-y-clip flex min-h-10 w-full cursor-text flex-wrap items-center gap-1 rounded-lg border bg-surface pl-2 py-1 text-base sm:text-sm transition-colors',
          // Room for the arrow that says it opens a list, and the clear button before it, both keeping to the first
          // line's end however many lines the chips take.
          chosen.length > 0 && !disabled ? 'pr-16' : 'pr-8',
          fieldBorder(invalid, 'focus-within'),
          disabled && 'cursor-not-allowed opacity-50',
        )}
      >
        <RoomItems list={fieldRef}>
        {shown.map((each) => (
          <Badge
            key={each}
            variant="outline"
            className="max-w-full"
            onRemove={disabled ? undefined : () => setChosen(chosen.filter((value) => value !== each))}
            removeLabel={words.removeChoice(labelOf(each))}
            removeFocusable={false}
          >
            {/* A name longer than the field is cut in it, its × still in reach: it is whole in the list, ticked. */}
            <span className="min-w-0 truncate tabular-nums">{labelOf(each)}</span>
          </Badge>
        ))}
        {hidden.length > 0 && (
          <Hint content={words.hiddenChoices(hidden.map(labelOf))} wrap>
            <Badge variant="soft">{`+${formatNumber(hidden.length)}`}</Badge>
          </Hint>
        )}
        <input
          ref={setInput}
          id={control.id ?? ownId}
          type="text"
          role="combobox"
          aria-label={ownName}
          aria-labelledby={control.labelledBy}
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && rows.length ? `${listId}-${at}` : undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={control.describedBy}
          autoComplete="off"
          disabled={disabled}
          value={text}
          placeholder={chosen.length ? '' : (placeholder ?? words.choosePlaceholder)}
          onChange={(event) => {
            setText(event.target.value)
            setActive(0)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onKeyDown={onKeyDown}
          key="text"
          className="h-7 min-w-24 flex-1 bg-transparent px-1.5 text-base sm:text-sm text-foreground placeholder:text-text-subtle focus:outline-none disabled:cursor-not-allowed"
        />
        </RoomItems>
        {/* A list to choose from, as a Combobox says: its arrow, which a click goes through to the field. */}
        <ChevronsUpDown aria-hidden className="pointer-events-none absolute right-2.5 top-3 size-4 shrink-0 text-muted-foreground" />
        {chosen.length > 0 && !disabled && (
          <span className="absolute right-7 top-2">
            <Hint content={words.clear}>
              <button
                type="button"
                aria-label={words.clear}
                onClick={(event) => {
                  event.stopPropagation()
                  setChosen([])
                  inputRef.current?.focus()
                }}
                className={CLOSE_SM}
              >
                <X />
              </button>
            </Hint>
          </span>
        )}
      </div>
      {name && chosen.map((each) => <input key={each} type="hidden" name={name} value={each} disabled={disabled} />)}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={layerRef}
                style={{ ...layer.style, width }}
                {...motionEntrances.floating(layer.side)}
                className={cn('z-50 flex flex-col overflow-hidden', FLOATING)}
              >
                {/* Its options are there at each letter; its edge glides to their height. */}
                <div ref={scrollRef} className="min-h-0 overflow-auto data-gliding:overflow-y-hidden">
                <div ref={foundRef} className="p-1">
                {full && (
                  <p id={fullId} className="px-2.5 pb-1 pt-1.5 text-xs text-muted-foreground">
                    {fullSaid}
                  </p>
                )}
                {rows.length === 0 && (
                  <p id={emptyId} className={cn('px-2.5 py-2 text-xs text-muted-foreground', FADES_IN)}>
                    {nothing}
                  </p>
                )}
                <ul
                  id={listId}
                  role="listbox"
                  aria-multiselectable="true"
                  {...named}
                  aria-describedby={rows.length === 0 ? emptyId : undefined}
                  className="relative text-sm"
                >
                  <GlidingGround as="li" row={() => document.getElementById(`${listId}-${at}`)} className="inset-x-0" />
                  {groups.map((group) => (
                    <li key={group || '·'} role="presentation">
                      {group && <div className="px-2.5 pb-1 pt-2 text-xs font-medium text-text-secondary">{group}</div>}
                      <ul role="group" aria-label={group || undefined}>
                        {rows.map((row, index) => {
                          if (groupOf(row) !== group) return null
                          const ticked = !row.create && chosen.includes(row.option.value)
                          return (
                            <li
                              key={`${row.create ? '+' : ''}${row.option.value}`}
                              id={`${listId}-${index}`}
                              role="option"
                              aria-selected={ticked}
                              aria-disabled={blocked(row) || undefined}
                              aria-describedby={heldBack(row) ? fullId : undefined}
                              // The focus stays in the field.
                              onPointerDown={(event) => event.preventDefault()}
                              onClick={() => toggle(row)}
                              onPointerMove={() => setActive(index)}
                              className={cn(
                                MENU_ROW,
                                'relative',
                                index === at && 'accent:text-brand-text',
                                blocked(row) && 'cursor-not-allowed opacity-50',
                              )}
                            >
                              <span className="grid size-4 shrink-0 place-items-center [&>svg]:size-4">
                                {row.create ? <Plus aria-hidden /> : ticked ? <Check aria-hidden /> : null}
                              </span>
                              <span className="flex min-w-0 flex-col">
                                <span className="truncate">{row.create ? words.create(row.option.label) : row.option.label}</span>
                                {row.option.description && <span className="text-xs text-muted-foreground">{row.option.description}</span>}
                              </span>
                            </li>
                          )
                        })}
                      </ul>
                    </li>
                  ))}
                </ul>
                </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  )
}
