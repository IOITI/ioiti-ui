// What is drawn of a value along a scale (Slider, RangeSlider, Playback): a track, its fill, a thumb.
import { cn } from './utils.js'

export const TRACK = 'absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-foreground/10'
export const FILL = 'absolute inset-y-0 rounded-full bg-foreground/70 accent:bg-brand'

// The browser's own range input, over the slider: what the pointer, the keys, a form and a screen reader have. Its track is
// hidden, and its thumb there to be taken but not seen: a browser moves it at once wherever it is sent. The slider draws its
// own of the same size at the same place, which can glide. In forced colours the browser's is seen, and the slider's is not.
const THUMB =
  '[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:opacity-0 active:[&::-webkit-slider-thumb]:cursor-grabbing forced-colors:[&::-webkit-slider-thumb]:opacity-100 ' +
  '[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:opacity-0 forced-colors:[&::-moz-range-thumb]:opacity-100'
/** What a hand takes, as it is drawn: in the page's colour, ringed in the text's (the accent's, where the look has one). */
const TAKEN = 'pointer-events-none absolute top-1/2 -translate-y-1/2 rounded-full border-2 border-foreground bg-background shadow-subtle accent:border-brand'
/** The thumb as it is drawn: a disc. */
export const DRAWN_THUMB = cn(TAKEN, 'size-4 forced-colors:hidden')
/** The edge of a window that can be moved: a slim one. */
export const DRAWN_GRIP = cn(TAKEN, 'h-5 w-2 -translate-x-1/2')
export const RANGE = cn(
  'absolute inset-x-0 top-1/2 h-5 w-full -translate-y-1/2 cursor-pointer appearance-none bg-transparent disabled:cursor-not-allowed',
  '[&::-webkit-slider-runnable-track]:bg-transparent [&::-moz-range-track]:bg-transparent',
  THUMB,
)
/** The range input over a grip, for the keys and a screen reader: the hand has the whole window (components/chart-overview.tsx). */
export const GRIP_RANGE =
  'pointer-events-none absolute top-1/2 h-5 w-2 -translate-x-1/2 -translate-y-1/2 appearance-none rounded-full bg-transparent ' +
  '[&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:opacity-0 [&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:opacity-0'
