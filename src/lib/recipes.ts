// The classes each role takes, the same in every component (design-system/guide/README.md): a component names its role
// here rather than writing its own, so that a menu, a toast or a badge of one component looks as another's, and a new
// component takes them. Internal to the package: an application composes the components.

/** The frame of a section of a page (a Panel) and of every card that stands as one, without its material. */
export const SECTION_FRAME = 'rounded-2xl border border-border/70 bg-surface/50 dark:bg-surface/25'

/** A section of a page, and every card that stands as one: a Panel, a data table's frame, a timeline, a ledger. */
export const SECTION = `${SECTION_FRAME} glass-card`

/** A section laid over the page (`data-over`, src/lib/laid-over.ts): as a dialog, nothing under it showing through. */
export const SECTION_OVER =
  'data-over:border-border data-over:bg-surface dark:data-over:bg-surface data-over:shadow-elevated data-over:glass-float'

/** Where a Section stands, which its size follows: a part is never larger than what holds it. */
export type SectionSize = 'sheet' | 'dialog' | 'part' | 'deep'

/** What each part of a Section takes in a size. */
export interface SectionRecipe {
  /** The line above a part that follows another, with the space on each side of it. */
  rule: string
  /** Its title and its description, with the bar beside them where it has one. */
  head: string
  title: string
  description: string
  /** What is at the end of its title's line, as tall as that line at least: centred on it. */
  action: string
  /** What it holds, under its header. */
  body: string
  /** What it takes with an icon, which stands in the bar's place. */
  icon: {
    /** The icon's tile (SECTION_ICON), and where it stands beside a title and its description. */
    tile: string
    beside: string
    /** Over the title's and the description's own. */
    title: string
    description: string
    /** In place of `action`: centred on its title's line, or on the tile where there is no description. */
    action: string
    actionAlone: string
  }
}

/**
 * The tile a Section's icon stands in: an EmptyState's colours in the neutral look, the accent's tint and its text with one.
 * Drawn, not said, as the bar.
 */
export const SECTION_ICON =
  'grid shrink-0 place-items-center border border-border bg-surface-raised text-muted-foreground accent:border-transparent accent:bg-brand-soft accent:text-brand-text'

/**
 * The bar beside the title of a part of a sheet or a dialog, as tall as the title and its description: ink, the accent's
 * colour with one. Drawn, not said: the heading is what a screen reader hears.
 */
const SECTION_BAR =
  'relative pl-3 before:absolute before:inset-y-1 before:left-0 before:w-0.75 before:rounded-full before:bg-foreground accent:before:bg-brand'

/**
 * The line between two parts (Section), drawn by the second, with the space on each side of it: a parent's `space-y-*`
 * collapses into its margin. The same under glass, as the rows of a list: the material's hairline is the dark edge of a
 * box, which nothing shows in the middle of a dark sheet.
 */
const SECTION_RULE = '[[data-slot=section]+&]:border-t [[data-slot=section]+&]:border-border/70'
const SECTION_RULE_WIDE = `${SECTION_RULE} [[data-slot=section]+&]:mt-8 [[data-slot=section]+&]:pt-8`
const SECTION_RULE_CLOSE = `${SECTION_RULE} [[data-slot=section]+&]:mt-6 [[data-slot=section]+&]:pt-6`

/**
 * A part of a sheet, a dialog or a panel (a Section), by where it stands: in a `sheet`, two steps above the text it
 * heads and a bar beside it; in a `dialog`, the same, a step less on a phone, where its own title is smaller; a `part`
 * of one of these, or of a panel, a step above the text, without a bar; `deep`er, the size of the text. The h3's
 * tracking at any level. With an icon, its tile stands in the bar's place. A Panel's own header is a sheet's part's, its
 * bar if asked for.
 */
export const SECTION_SIZE: Record<SectionSize, SectionRecipe> = {
  sheet: {
    rule: SECTION_RULE_WIDE,
    head: SECTION_BAR,
    title: 'text-lg tracking-(--tracking-snug)',
    description: 'mt-0.5 text-sm',
    action: 'min-h-7',
    body: 'mt-4',
    icon: {
      tile: 'size-10 rounded-lg [&>svg]:size-5',
      beside: 'mt-0.5',
      title: 'text-lg/6',
      description: 'mt-0',
      action: 'min-h-6',
      actionAlone: 'min-h-10',
    },
  },
  dialog: {
    rule: SECTION_RULE_WIDE,
    head: SECTION_BAR,
    title: 'text-base tracking-(--tracking-snug) sm:text-lg',
    description: 'mt-0.5 text-sm',
    action: 'min-h-6 sm:min-h-7',
    body: 'mt-4',
    icon: {
      tile: 'size-10 rounded-lg [&>svg]:size-5',
      beside: 'mt-0.5',
      title: 'sm:text-lg/6',
      description: 'mt-0',
      action: 'min-h-6',
      actionAlone: 'min-h-10',
    },
  },
  part: {
    rule: SECTION_RULE_CLOSE,
    head: '',
    title: 'text-base tracking-(--tracking-snug)',
    description: 'mt-1 text-sm',
    action: 'min-h-6',
    body: 'mt-3',
    icon: {
      tile: 'size-8 rounded-md [&>svg]:size-4',
      beside: 'mt-1.5',
      title: '',
      description: 'mt-0',
      action: 'min-h-6',
      actionAlone: 'min-h-8',
    },
  },
  deep: {
    rule: SECTION_RULE_CLOSE,
    head: '',
    title: 'text-sm',
    description: 'mt-1 text-xs',
    action: '',
    body: 'mt-3',
    icon: {
      tile: 'size-8 rounded-md [&>svg]:size-4',
      beside: 'mt-0.5',
      title: '',
      description: 'mt-0',
      action: 'min-h-5',
      actionAlone: 'min-h-8',
    },
  },
}

/**
 * The title of a part beside what it holds (AnnotatedSection): side by side where what it holds has 20rem at least, one
 * under the other otherwise, by the room there is and not the window's (a sheet, a dialog, a panel). The title's column
 * is 11rem in a sheet and follows its room up to 18rem, a side's width (Columns): the same in every part of one place,
 * what they hold taking the rest, its first line (`text-sm`) on the title's where that is a step above the text.
 */
export const SECTION_BESIDE = {
  root: 'flex flex-wrap gap-x-7 gap-y-4',
  head: 'min-w-0 grow basis-[clamp(11rem,28%,18rem)]',
  body: 'min-w-0 grow-999 basis-80',
  /** Over what it holds, but where its title is as tall as the text (`deep`). */
  line: 'pt-0.5',
} as const

// What opens over the page carries `glass-opens` too, for what its look draws as it comes (glass.css, ink.css), beside
// its role's motion (motion-recipes.ts). Not a tooltip, which comes and goes under the pointer all day.

/** What floats beside its trigger: a popover, a menu, a list of options, a date picker, a panel of notifications. */
export const FLOATING = 'rounded-xl border border-border bg-surface text-foreground shadow-elevated glass-float glass-opens'

/** What says what a control means, or reads a chart: a Hint, a chart's tooltip, the collapsed sidebar's tip. */
export const TOOLTIP = 'rounded-lg border border-border bg-surface text-foreground shadow-elevated glass-float'

/** A dialog, the search, a tour's card: what floats over the whole page. */
export const DIALOG = 'rounded-2xl border border-border bg-surface text-foreground shadow-elevated glass-float glass-opens'

/** A toast, a bar that floats over the page (a selection's actions). */
export const TOAST = 'rounded-xl border border-border bg-surface text-foreground shadow-elevated glass-float glass-opens'

/** The bar of a phone (AppShell's `phoneBar`): it floats as the others do, but is always there, so nothing is drawn as it comes. */
export const PHONE_BAR = 'rounded-3xl border border-border bg-surface text-foreground shadow-elevated glass-float'

/** A control of that bar: as high as a thumb, round, its icon as the top bar's. */
export const PHONE_BAR_CONTROL =
  'relative flex h-11 min-w-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2 text-sm font-medium transition-[color,background-color,scale] hover:bg-surface-hover aria-expanded:bg-surface-hover motion-safe:active:scale-[0.97] focus-ring [&>svg]:size-[18px] [&>svg]:shrink-0'

/**
 * What that bar folds away as the page is read down (its `data-small`): it gives its room up as it fades, cut at its edge.
 * A margin taken back around it leaves a badge or a focus ring whole.
 */
export const PHONE_BAR_FOLDS =
  'pointer-events-none -m-1.5 grid shrink-0 grid-cols-[minmax(0,1fr)] overflow-clip p-1.5 transition-[grid-template-columns,opacity,visibility] duration-300 ease-soft *:pointer-events-auto motion-reduce:transition-[opacity,visibility] group-data-small/phone-bar:invisible group-data-small/phone-bar:grid-cols-[minmax(0,0fr)] group-data-small/phone-bar:opacity-0'

/** A row of a menu or of a list of options; what is under the pointer or the keyboard is `bg-surface-hover`. */
export const MENU_ROW =
  'flex cursor-pointer select-none items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm text-foreground outline-none transition-colors'

/** What is behind a dialog, a sheet, the drawer, the search, a tour. Under an ink material, the ink's, and no blur. */
export const SCRIM =
  'bg-neutral-950/40 dark:bg-black/60 backdrop-blur-[2px] glass:bg-[var(--glass-scrim)] inked:bg-(color:--ink-scrim) inked:backdrop-blur-none'

/** The scrim as an SVG fill, where a mask cuts a hole in it (a tour's step). */
export const SCRIM_FILL = 'fill-black/40 dark:fill-black/60 glass:fill-(--glass-scrim) inked:fill-(--ink-scrim)'

/** What can't be used: half its strength, the pointer saying so. */
export const DISABLED = 'disabled:cursor-not-allowed disabled:opacity-50'

/**
 * A control that is pressed (a button, an icon button): the pointer, and it gives a little, where motion is allowed, its
 * colours and its size changing in one short transition (a control's own, given after it, wins).
 */
export const PRESSABLE = `cursor-pointer transition-[color,background-color,border-color,box-shadow,opacity,scale,translate] motion-safe:active:scale-[0.97] ${DISABLED}`

/** What takes the place of another (a spinner, an icon, a word): it fades in as it is put in the page, the other gone at once. */
export const FADES_IN = 'transition-opacity duration-150 ease-fast starting:opacity-0'

/** On a button or a chip whose width glides to what it now holds (Reshape): that is cut at its edge, never squeezed. */
export const RESHAPES = 'data-gliding:overflow-hidden data-gliding:*:shrink-0'

/** On a frame whose height glides to what it now holds (Glides, Room): that is cut at its edge. */
export const GLIDES = 'data-gliding:overflow-y-clip'

/**
 * The arrow that turns as what it opens opens (a row, a section, a list), with `rotate-90` or `rotate-180` once open: one
 * timing everywhere, at once where motion is reduced.
 */
export const CHEVRON = 'motion-safe:transition-transform motion-safe:duration-200 ease-fast'

/** The × of a toast, a chip, a popover's header. */
export const CLOSE_SM =
  'grid size-6 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground [&>svg]:size-3.5'

/** The × of a dialog, a sheet, an alert. */
export const CLOSE_MD =
  'grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground [&>svg]:size-4'

/** What a state, a figure or a message means. The tones keep their colours in every look. */
export type Tone = 'neutral' | 'positive' | 'negative' | 'warning' | 'info'

/** The tone as text: a figure, an error, a word of state. */
export const TONE_TEXT: Record<Tone, string> = {
  neutral: 'text-muted-foreground',
  positive: 'text-positive',
  negative: 'text-negative',
  warning: 'text-warning',
  info: 'text-info',
}

/**
 * The tone's word on a faint ground of its own colour (a soft badge, a chip, an alert's box): 5 % in light, so that
 * the word keeps 4.5:1 on a hovered row too, 10 % in dark (recipes.test.ts measures it).
 */
export const TONE_SOFT: Record<Tone, string> = {
  neutral: 'bg-muted text-text-secondary',
  positive: 'bg-positive/5 text-positive dark:bg-positive/10',
  negative: 'bg-negative/5 text-negative dark:bg-negative/10',
  warning: 'bg-warning/5 text-warning dark:bg-warning/10',
  info: 'bg-info/5 text-info dark:bg-info/10',
}

/** A line in the tone (an outline badge, an alert's border, a field in error). */
export const TONE_LINE: Record<Tone, string> = {
  neutral: 'border-border',
  positive: 'border-positive/30',
  negative: 'border-negative/30',
  warning: 'border-warning/30',
  info: 'border-info/30',
}

/** The tone filled, the page's own colour on it (a solid badge, a count, a destructive action). */
export const TONE_SOLID: Record<Tone, string> = {
  neutral: 'bg-foreground text-background',
  positive: 'bg-positive text-background',
  negative: 'bg-negative text-background',
  warning: 'bg-warning text-background',
  info: 'bg-info text-background',
}

/** A dot in the tone (a live state, a row's marker). */
export const TONE_MARK: Record<Tone, string> = {
  neutral: 'bg-muted-foreground',
  positive: 'bg-positive',
  negative: 'bg-negative',
  warning: 'bg-warning',
  info: 'bg-info',
}

/** What each part of a plain table takes in a density. */
export interface TableRecipe {
  table: string
  head: string
  body: string
  /** A row of the head, and a row of the body. */
  headRow: string
  row: string
  /** A header cell; what it adds over figures, and over words. */
  headerCell: string
  headerCellNumeric: string
  headerCellPlain: string
  /** A cell, and what it adds for a figure. */
  cell: string
  cellNumeric: string
  /** The foot, where totals stand: under a full line, in a weight that sets them apart. */
  foot: string
}

/**
 * A plain table (Table), part by part, in each density: `regular`, records in a panel; `compact`, the same in small
 * text; `dense`, figures side by side in narrow cells. Written here, not in the component, because the doctor
 * (src/doctor) reads them too: it tells a table an application wrote by hand in these very classes, and which density
 * draws it. Each density written out whole, no object spread into another: a bundle that draws no table drops them.
 * `tight`: the same sizes of text as `regular` in rows half as tall, a line above each, for a long list of figures a
 * page folds away.
 */
export const TABLE_DENSITY: Record<'regular' | 'compact' | 'dense' | 'tight', TableRecipe> = {
  regular: {
    table: 'w-full text-left text-sm',
    head: 'text-muted-foreground text-xs',
    body: 'divide-y divide-border/40',
    headRow: '',
    row: '',
    headerCell: 'py-2 pr-4 font-medium last:pr-0',
    headerCellNumeric: 'text-right',
    headerCellPlain: '',
    cell: 'py-2.5 pr-4 last:pr-0',
    cellNumeric: 'text-right tabular-nums',
    foot: 'border-t border-border font-medium',
  },
  compact: {
    table: 'w-full text-left text-xs',
    head: 'text-muted-foreground',
    body: 'divide-y divide-border/40',
    headRow: '',
    row: '',
    headerCell: 'py-2 pr-4 font-medium last:pr-0',
    headerCellNumeric: 'text-right',
    headerCellPlain: '',
    cell: 'py-2.5 pr-4 last:pr-0',
    cellNumeric: 'text-right tabular-nums',
    foot: 'border-t border-border font-medium',
  },
  dense: {
    table: 'w-full whitespace-nowrap text-sm',
    head: '',
    body: 'tabular-nums',
    headRow: 'text-xs text-muted-foreground',
    row: 'border-t border-border/40',
    headerCell: 'p-2 font-medium',
    headerCellNumeric: 'text-right',
    headerCellPlain: 'text-left',
    cell: 'p-2',
    cellNumeric: 'text-right',
    foot: 'border-t border-border font-medium tabular-nums',
  },
  tight: {
    table: 'w-full text-left text-sm',
    head: 'text-muted-foreground text-xs',
    body: '',
    headRow: '',
    row: 'border-t border-border/40',
    headerCell: 'py-1 pr-4 font-medium last:pr-0',
    headerCellNumeric: 'text-right',
    headerCellPlain: '',
    cell: 'py-1 pr-4 last:pr-0',
    cellNumeric: 'text-right tabular-nums',
    foot: 'border-t border-border font-medium',
  },
}

/** The frame a table scrolls sideways in, positioned: it holds all it scrolls. */
export const TABLE_FRAME = 'relative min-w-0 overflow-x-auto'

/**
 * A heading that stays in sight while the rows scroll under it, in a frame of capped height (Table's `maxHeight`).
 * Its ground hides the rows it stands over: the colour of the panel it is in, as one opaque paint. A panel is the
 * surface at half its strength over the page (a quarter in dark), so the heading paints the page's colour and that
 * same veil of the surface over it; under glass, the card's own veil over the glass's base colour; under an ink
 * material, the card's own colour, opaque. No blur: the design blurs its tiles and what floats, and a heading is neither.
 */
export const TABLE_HEAD_STAYS = [
  'sticky top-0 z-[1] bg-background',
  'bg-[image:linear-gradient(color-mix(in_oklab,var(--surface)_50%,transparent),color-mix(in_oklab,var(--surface)_50%,transparent))]',
  'dark:bg-[image:linear-gradient(color-mix(in_oklab,var(--surface)_25%,transparent),color-mix(in_oklab,var(--surface)_25%,transparent))]',
  'glass:bg-(color:--glass-base) glass:bg-[image:linear-gradient(var(--glass-card),var(--glass-card))]',
  'inked:bg-(color:--ink-card) inked:bg-none',
].join(' ')

/** The column a page's parts stand in, one under the other (AppShell's page). A page needs none of its own. */
export const PAGE_STACK = 'flex flex-col gap-6'

/**
 * The controls that govern what is under them (FilterBar), side by side and wrapping: centred, or their bottoms in a
 * line for fields with a label above. With an end: the controls at the start in one group, the end's in another,
 * pushed apart, the end going under on a phone.
 */
export const FILTER_BAR = {
  center: 'flex flex-wrap items-center gap-3',
  end: 'flex flex-wrap items-end gap-3',
  split: 'justify-between',
  start: { center: 'flex min-w-0 flex-wrap items-center gap-3', end: 'flex min-w-0 flex-wrap items-end gap-3' },
  ends: 'flex flex-wrap items-center gap-2',
} as const

/** Parts side by side (Columns): a grid, at the page's gap or a panel's (compact), one column under its breakpoint. */
export const COLUMNS_GRID = { page: 'grid gap-6', compact: 'grid gap-4' } as const

/** Its columns from each breakpoint, written out whole for Tailwind to find them. The side is 18rem wide. */
export const COLUMNS_LAYOUT = {
  halves: { md: 'md:grid-cols-2', lg: 'lg:grid-cols-2', xl: 'xl:grid-cols-2' },
  thirds: { md: 'md:grid-cols-3', lg: 'lg:grid-cols-3', xl: 'xl:grid-cols-3' },
  'main-side': { md: 'md:grid-cols-[minmax(0,1fr)_18rem]', lg: 'lg:grid-cols-[minmax(0,1fr)_18rem]', xl: 'xl:grid-cols-[minmax(0,1fr)_18rem]' },
  'side-main': { md: 'md:grid-cols-[18rem_minmax(0,1fr)]', lg: 'lg:grid-cols-[18rem_minmax(0,1fr)]', xl: 'xl:grid-cols-[18rem_minmax(0,1fr)]' },
} as const

/**
 * The same, from a width of the room they have (`COLUMNS_ROOM` around them) in place of the window's: 672, 896 and 1152 px,
 * what the window's leave a page beside its menu.
 */
export const COLUMNS_ROOM = '@container w-full min-w-0'
export const COLUMNS_ROOM_LAYOUT = {
  halves: { md: '@2xl:grid-cols-2', lg: '@4xl:grid-cols-2', xl: '@6xl:grid-cols-2' },
  thirds: { md: '@2xl:grid-cols-3', lg: '@4xl:grid-cols-3', xl: '@6xl:grid-cols-3' },
  'main-side': { md: '@2xl:grid-cols-[minmax(0,1fr)_18rem]', lg: '@4xl:grid-cols-[minmax(0,1fr)_18rem]', xl: '@6xl:grid-cols-[minmax(0,1fr)_18rem]' },
  'side-main': { md: '@2xl:grid-cols-[18rem_minmax(0,1fr)]', lg: '@4xl:grid-cols-[18rem_minmax(0,1fr)]', xl: '@6xl:grid-cols-[18rem_minmax(0,1fr)]' },
} as const

/** Tiles side by side (KpiGrid). */
export const KPI_GRID = 'grid gap-3 sm:gap-4'

/** Its columns, written out whole for Tailwind to find them: two on a phone, the columns asked from a wide screen up. */
export const KPI_GRID_COLUMNS = {
  2: 'grid-cols-2',
  3: 'grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-2 xl:grid-cols-4',
  5: 'grid-cols-2 lg:grid-cols-3 xl:grid-cols-5',
  6: 'grid-cols-2 lg:grid-cols-3 xl:grid-cols-6',
}
