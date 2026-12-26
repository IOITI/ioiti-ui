import { useId, useRef, useState } from 'react'
import type { ChangeEvent, ReactNode, Ref } from 'react'

import { useControllableState } from '../lib/controllable.js'
import { dataAttributes } from '../lib/data-attributes.js'
import type { DataAttributes } from '../lib/data-attributes.js'
import { invalidOf } from '../lib/field-border.js'
import { cn } from '../lib/utils.js'
import { FieldContext, useFieldControl, useLabelWords } from './field-context.js'
import { useFormat, useMessages } from './locale-context.js'
import { METER_FILL } from './meter-tones.js'
import type { MeterTone } from './meter-tones.js'
import { NumberInput } from './NumberInput.js'

export interface SliderTick {
  value: number
  label?: ReactNode
}

export interface SliderLevel {
  from: number
  to: number
  tone: MeterTone
}

interface SliderBase extends DataAttributes {
  /** What it sets, shown above it: "Risk per trade". Left out in a Field, whose label names it. */
  label?: ReactNode
  /** Its name for a screen reader, where the label is not text. */
  'aria-label'?: string
  /** The id of what names it, in place of its label: a heading. A Field's label names it without it. */
  'aria-labelledby'?: string
  /** Read out with it: what a Field around it says under it (its description, its error). */
  'aria-describedby'?: string
  /** Marked invalid, as a Field with an error marks it. */
  'aria-invalid'?: boolean | 'true' | 'false'
  min?: number
  max?: number
  step?: number
  /** The value in words: "2.5%", "45 min". The provider's number by default, to the step's decimals. */
  format?: (value: number) => string
  /** Marks under the track: at every step (`true`), at the values given, or with their labels. */
  ticks?: boolean | number[] | SliderTick[]
  /** Bands of the track in a tone: where a value is safe, to watch, too far. */
  levels?: SliderLevel[]
  disabled?: boolean
  className?: string
}

export interface SliderProps extends SliderBase {
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
  /** A field beside it, to type the value. */
  showInput?: boolean
  /** Its range input's id, for a `<label htmlFor>`; in a FormItem, the item's. */
  id?: string
  /** The name its value is sent under with a form (its range input's own): the number as code writes it ("2.5"). */
  name?: string
  /** Its range input, to focus it. */
  ref?: Ref<HTMLInputElement>
}

export interface RangeSliderProps extends SliderBase {
  value?: [number, number]
  defaultValue?: [number, number]
  onChange?: (value: [number, number]) => void
  /** The id of its first thumb (the lower value's range input), for a `<label htmlFor>`; in a FormItem, the item's. */
  id?: string
  /** The name its two values are sent under with a form, in order: the lower, then the upper (each thumb's own). */
  name?: string
  /** Its first thumb (the lower value's range input), to focus it. */
  ref?: Ref<HTMLInputElement>
}

/** Whether a label is drawn: something to show, not nothing. */
const shown = (label: ReactNode) => label !== undefined && label !== null && label !== false && label !== ''

// The browser's own range input, over the slider: what the pointer, the keys, a form and a screen reader have. Its track is
// hidden, and its thumb there to be taken but not seen: a browser moves it at once wherever it is sent. The slider draws its
// own of the same size at the same place, which can glide. In forced colours the browser's is seen, and the slider's is not.
const THUMB =
  '[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:opacity-0 active:[&::-webkit-slider-thumb]:cursor-grabbing forced-colors:[&::-webkit-slider-thumb]:opacity-100 ' +
  '[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:opacity-0 forced-colors:[&::-moz-range-thumb]:opacity-100'
/** The thumb as it is drawn: a disc in the page's colour, ringed in the text's (the accent's, where the look has one). */
const DRAWN_THUMB =
  'pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 rounded-full border-2 border-foreground bg-background shadow-subtle accent:border-brand forced-colors:hidden'
/** Sent elsewhere, by a press on the track or a key, the thumb and the fill go there; held, they are under the finger at once. */
const GOES = 'motion-safe:transition-[left,width] motion-safe:duration-200 ease-soft'
const RANGE = cn(
  'absolute inset-x-0 top-1/2 h-5 w-full -translate-y-1/2 cursor-pointer appearance-none bg-transparent disabled:cursor-not-allowed',
  '[&::-webkit-slider-runnable-track]:bg-transparent [&::-moz-range-track]:bg-transparent',
  THUMB,
)

function tickList(ticks: SliderBase['ticks'], min: number, max: number, step: number): SliderTick[] {
  if (!ticks) return []
  if (ticks === true) {
    const count = Math.floor((max - min) / step)
    return count > 40 ? [] : Array.from({ length: count + 1 }, (_, index) => ({ value: min + index * step }))
  }
  return ticks.map((tick) => (typeof tick === 'number' ? { value: tick } : tick))
}

/** Whether a slider's thumb is being dragged: pressed, and moved since. */
function useDragged() {
  const [dragged, setDragged] = useState(false)
  const pressed = useRef(false)
  const letGo = () => {
    pressed.current = false
    setDragged(false)
  }
  return {
    dragged,
    drag: {
      onPointerDown: () => {
        pressed.current = true
      },
      onPointerMove: () => {
        if (pressed.current && !dragged) setDragged(true)
      },
      onPointerUp: letGo,
      onPointerCancel: letGo,
    },
  }
}

/** The track: its bands, its fill from `from` to `to` (in percent), its ticks under it. */
function Track({
  from,
  to,
  thumbs,
  dragged,
  levels,
  ticks,
  min,
  max,
  children,
}: {
  from: number
  to: number
  /** Where its thumbs are, in percent. */
  thumbs: number[]
  dragged: boolean
  levels: SliderLevel[]
  ticks: SliderTick[]
  min: number
  max: number
  children: ReactNode
}) {
  const at = (value: number) => ((value - min) / (max - min || 1)) * 100
  const labelled = ticks.some((tick) => tick.label !== undefined)
  return (
    <div className={cn('relative', labelled ? 'pb-5' : ticks.length ? 'pb-2' : '')}>
      <div className="relative h-5">
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-foreground/10">
          {levels.map((level, index) => (
            <span
              key={index}
              aria-hidden
              className={cn('absolute inset-y-0 opacity-30', METER_FILL[level.tone])}
              style={{ left: `${at(level.from)}%`, width: `${at(level.to) - at(level.from)}%` }}
            />
          ))}
          <span
            aria-hidden
            className={cn('absolute inset-y-0 rounded-full bg-foreground/70 accent:bg-brand', !dragged && GOES)}
            style={{ left: `${from}%`, width: `${Math.max(to - from, 0)}%` }}
          />
        </div>
        {thumbs.map((thumb, index) => (
          // Where the browser puts its own: a thumb's width in all from the track's ends.
          <span key={index} aria-hidden data-thumb="" className={cn(DRAWN_THUMB, !dragged && GOES)} style={{ left: `calc(${thumb / 100} * (100% - 1rem))` }} />
        ))}
        {children}
      </div>
      {ticks.map((tick) => (
        <span key={tick.value} aria-hidden className="absolute top-5 -translate-x-1/2 text-center" style={{ left: `${at(tick.value)}%` }}>
          <span className="mx-auto block h-1 w-px bg-border-hover" />
          {tick.label !== undefined && <span className="mt-0.5 block whitespace-nowrap text-[11px] text-muted-foreground">{tick.label}</span>}
        </span>
      ))}
    </div>
  )
}

/** The value in words: the format given, or the provider's number to the step's decimals ("2.5" for a step of 0.5). */
function useValueFormat(format: ((value: number) => string) | undefined, step: number): (value: number) => string {
  const { formatNumber } = useFormat()
  return format ?? ((number) => formatNumber(number, step < 1 ? (String(step).split('.')[1]?.length ?? 0) : 0))
}

function Header({ id, label, said }: { id: string; label: ReactNode; said: string }) {
  return (
    <div className="mb-1 flex items-baseline justify-between gap-3 text-xs">
      <span id={id} className="text-text-secondary">
        {label}
      </span>
      <span aria-hidden className="tabular-nums text-foreground">
        {said}
      </span>
    </div>
  )
}

/**
 * A value chosen along a scale: a risk, a share, a delay. The browser's own range input, its keyboard and
 * its screen reader's support with it (the arrows, Page Up and Down, Home and End), its value in words.
 * Its scale may show ticks and bands in a tone; a field beside it types the value.
 */
export function Slider({
  label,
  'aria-label': name,
  'aria-labelledby': labelledBy,
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
  value,
  defaultValue,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  format: given,
  ticks,
  levels = [],
  showInput = false,
  disabled = false,
  className,
  id: givenId,
  name: formName,
  ref,
  ...rest
}: SliderProps) {
  const format = useValueFormat(given, step)
  const { dragged, drag } = useDragged()
  const [current, setCurrent] = useControllableState(value, defaultValue ?? min, onChange)
  const id = useId()
  // Named by what it is given, else by its label, else by a Field's or a FormItem's around it, which describe it and
  // mark it too.
  const control = useFieldControl({
    id: givenId,
    labelledBy: labelledBy ?? (name || !shown(label) ? undefined : id),
    named: Boolean(name),
    describedBy,
    invalid: invalidOf(undefined, ariaInvalid),
  })
  const at = ((current - min) / (max - min || 1)) * 100
  return (
    <div {...dataAttributes(rest)} className={cn('flex w-full items-end gap-4', className)}>
      {/* Disabled, half its strength (DISABLED), the field beside it on its own. */}
      <div className={cn('min-w-0 flex-1', disabled && 'opacity-50')}>
        <Header id={id} label={label} said={format(current)} />
        <Track from={0} to={at} thumbs={[at]} dragged={dragged} levels={levels} ticks={tickList(ticks, min, max, step)} min={min} max={max}>
          <input
            ref={ref}
            id={control.id}
            name={formName}
            type="range"
            min={min}
            max={max}
            step={step}
            value={current}
            disabled={disabled}
            aria-labelledby={control.labelledBy}
            aria-label={name}
            aria-valuetext={format(current)}
            aria-describedby={control.describedBy}
            aria-invalid={control.invalid || undefined}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setCurrent(Number(event.target.value))}
            {...drag}
            className={RANGE}
          />
        </Track>
      </div>
      {showInput && (
        <div className="w-28 shrink-0">
          {/* Its own field, the slider's value typed: named, described and marked as the slider is, never given the id
              of a field around it (the slider's). */}
          <FieldContext.Provider value={null}>
            <NumberInput
              label={typeof label === 'string' ? label : name}
              aria-labelledby={typeof label === 'string' || name ? undefined : control.labelledBy}
              aria-describedby={control.describedBy}
              aria-invalid={control.invalid || undefined}
              value={current}
              onChange={(typed) => typed !== null && setCurrent(Math.min(max, Math.max(min, typed)))}
              min={min}
              max={max}
              step={step}
              steppers={false}
              disabled={disabled}
            />
          </FieldContext.Provider>
        </div>
      )}
    </div>
  )
}

/** Two values along a scale, a range between them: a price from and to, the hours a task may run. */
export function RangeSlider({
  label,
  'aria-label': givenName,
  'aria-labelledby': labelledBy,
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
  value,
  defaultValue,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  format: given,
  ticks,
  levels = [],
  disabled = false,
  className,
  id: givenId,
  name: formName,
  ref,
  ...rest
}: RangeSliderProps) {
  const format = useValueFormat(given, step)
  const { dragged, drag } = useDragged()
  const words = useMessages().numberInput
  const [current, setCurrent] = useControllableState<[number, number]>(value, defaultValue ?? [min, max], onChange)
  const id = useId()
  const [low, high] = current
  const at = (number: number) => ((number - min) / (max - min || 1)) * 100
  const ownName = givenName ?? (typeof label === 'string' ? label : undefined)
  // Named by what it is given or its label, else by a Field's or a FormItem's around it: the two thumbs a group named
  // by it, each said with its words ("Price, from"). Described and marked by them too.
  const control = useFieldControl({
    id: givenId,
    labelledBy,
    named: Boolean(ownName) || shown(label),
    describedBy,
    invalid: invalidOf(undefined, ariaInvalid),
  })
  const labelWords = useLabelWords(control.labelledBy)
  const name = ownName ?? labelWords ?? words.rangeName
  const thumb = { name: formName, describedBy: control.describedBy, invalid: control.invalid || undefined }
  return (
    <div
      {...dataAttributes(rest)}
      role={control.labelledBy ? 'group' : undefined}
      aria-labelledby={control.labelledBy}
      className={cn('w-full', disabled && 'opacity-50', className)}
    >
      <Header id={id} label={label} said={words.rangeValue({ from: format(low), to: format(high) })} />
      <Track from={at(low)} to={at(high)} thumbs={[at(low), at(high)]} dragged={dragged} levels={levels} ticks={tickList(ticks, min, max, step)} min={min} max={max}>
        {/* Two inputs over each other, each taking the pointer on its thumb only. */}
        <input
          ref={ref}
          id={control.id}
          name={thumb.name}
          type="range"
          min={min}
          max={max}
          step={step}
          value={low}
          disabled={disabled}
          aria-label={words.rangeFrom(name)}
          aria-valuetext={format(low)}
          aria-describedby={thumb.describedBy}
          aria-invalid={thumb.invalid}
          onChange={(event: ChangeEvent<HTMLInputElement>) => setCurrent([Math.min(Number(event.target.value), high), high])}
          {...drag}
          // At the top of the scale, the lower thumb is the one that can still move: it is above the other.
          className={cn(RANGE, 'pointer-events-none', low >= max - step ? 'z-20' : 'z-10')}
        />
        <input
          name={thumb.name}
          type="range"
          min={min}
          max={max}
          step={step}
          value={high}
          disabled={disabled}
          aria-label={words.rangeTo(name)}
          aria-valuetext={format(high)}
          aria-describedby={thumb.describedBy}
          aria-invalid={thumb.invalid}
          onChange={(event: ChangeEvent<HTMLInputElement>) => setCurrent([low, Math.max(Number(event.target.value), low)])}
          {...drag}
          className={cn(RANGE, 'pointer-events-none z-10')}
        />
      </Track>
    </div>
  )
}
