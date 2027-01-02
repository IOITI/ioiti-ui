import { useRef } from 'react'

import { Button, buttonClassName } from './ui/button.js'
import type { DateRange } from './ui/calendar.js'
import { DateRangePicker } from './ui/date-picker.js'
import { useMessages } from './locale-context.js'
import { ALL_TIME, lastDays, rangeParams } from '../lib/dateRange.js'
import { onlyOne, useSentMark } from '../lib/sent-mark.js'

/** A range offered at once: the last so many days (ending on `today`), or a range of its own. */
export interface DateRangePreset {
  label: string
  days?: number
  range?: DateRange
}

/** The days of the presets offered by default, each named in the provider's words ("7 days": `date.lastDays`). */
const PRESET_DAYS = [7, 30, 90]

// The fill of the range chosen, which goes from one button to the next.
const FILL = {
  className: buttonClassName({ variant: 'primary', size: 'sm' }),
  bare: { 'background-color': 'transparent', 'background-image': 'none', 'border-color': 'transparent', 'box-shadow': 'none' },
  behind: true,
}

/** The props of `DateRangeFilter`. */
export interface DateRangeFilterProps {
  value: DateRange
  onChange: (range: DateRange) => void
  /** The ranges offered first; the last 7, 30 and 90 days by default ("7 days", in the provider's words). */
  presets?: DateRangePreset[]
  /** An "All time" button, after the presets (in the provider's words). */
  allTime?: boolean
  /** The day the presets of days end on: today by default, the last day there is data for otherwise. */
  today?: Date
  /** The first and the last day the calendar offers. */
  minDate?: Date
  maxDate?: Date
}

/**
 * Presets first (the ranges people actually ask for), the calendar for anything else: in the provider's words, its
 * locale and its first day of the week (IoitiProvider).
 */
export function DateRangeFilter({
  value,
  onChange,
  presets,
  allTime = true,
  today,
  minDate,
  maxDate,
}: DateRangeFilterProps) {
  const words = useMessages().date
  const box = useRef<HTMLDivElement>(null)
  useSentMark(() => onlyOne(box.current, ':scope > [aria-pressed="true"]'), FILL)
  const offered = presets ?? PRESET_DAYS.map((days) => ({ label: words.lastDays(days), days }))
  const isAllTime = !value.from && !value.to
  const current = rangeParams(value)
  const rangeOf = (preset: DateRangePreset): DateRange => preset.range ?? lastDays(preset.days ?? 1, today)
  const isPreset = (preset: DateRangePreset) => {
    const range = rangeParams(rangeOf(preset))
    return range.from === current.from && range.to === current.to
  }
  return (
    <div ref={box} className="isolate flex max-w-full flex-wrap items-center gap-2">
      {offered.map((preset) => (
        <Button
          key={preset.label}
          // Filled: the one cue that says which range the page shows.
          variant={isPreset(preset) ? 'primary' : 'outline'}
          size="sm"
          aria-pressed={isPreset(preset)}
          onClick={() => onChange(rangeOf(preset))}
        >
          {preset.label}
        </Button>
      ))}
      {allTime && (
        <Button variant={isAllTime ? 'primary' : 'outline'} size="sm" aria-pressed={isAllTime} onClick={() => onChange(ALL_TIME)}>
          {words.allTime}
        </Button>
      )}
      <DateRangePicker
        value={value}
        onChange={onChange}
        placeholder={words.customRange}
        align="end"
        minDate={minDate}
        maxDate={maxDate}
      />
    </div>
  )
}
