/** The frame of a section of a page (a Panel) and of every card that stands as one, without its material. */
export declare const SECTION_FRAME = "rounded-2xl border border-border/70 bg-surface/50 dark:bg-surface/25";
/** A section of a page, and every card that stands as one: a Panel, a data table's frame, a timeline, a ledger. */
export declare const SECTION = "rounded-2xl border border-border/70 bg-surface/50 dark:bg-surface/25 glass-card";
/** A section laid over the page (`data-over`, src/lib/laid-over.ts): as a dialog, nothing under it showing through. */
export declare const SECTION_OVER = "data-over:border-border data-over:bg-surface dark:data-over:bg-surface data-over:shadow-elevated data-over:glass-float";
/** Where a Section stands, which its size follows: a part is never larger than what holds it. */
export type SectionSize = 'sheet' | 'dialog' | 'part' | 'deep';
/** What each part of a Section takes in a size. */
export interface SectionRecipe {
    /** The line above a part that follows another, with the space on each side of it. */
    rule: string;
    /** Its title and its description, with the bar beside them where it has one. */
    head: string;
    title: string;
    description: string;
    /** What is at the end of its title's line, as tall as that line at least: centred on it. */
    action: string;
    /** What it holds, under its header. */
    body: string;
    /** What it takes with an icon, which stands in the bar's place. */
    icon: {
        /** The icon's tile (SECTION_ICON), and where it stands beside a title and its description. */
        tile: string;
        beside: string;
        /** Over the title's and the description's own. */
        title: string;
        description: string;
        /** In place of `action`: centred on its title's line, or on the tile where there is no description. */
        action: string;
        actionAlone: string;
    };
}
/**
 * The tile a Section's icon stands in: an EmptyState's colours in the neutral look, the accent's tint and its text with one.
 * Drawn, not said, as the bar.
 */
export declare const SECTION_ICON = "grid shrink-0 place-items-center border border-border bg-surface-raised text-muted-foreground accent:border-transparent accent:bg-brand-soft accent:text-brand-text";
/**
 * A part of a sheet, a dialog or a panel (a Section), by where it stands: in a `sheet`, two steps above the text it
 * heads and a bar beside it; in a `dialog`, the same, a step less on a phone, where its own title is smaller; a `part`
 * of one of these, or of a panel, a step above the text, without a bar; `deep`er, the size of the text. The h3's
 * tracking at any level. With an icon, its tile stands in the bar's place. A Panel's own header is a sheet's part's, its
 * bar if asked for.
 */
export declare const SECTION_SIZE: Record<SectionSize, SectionRecipe>;
/**
 * The title of a part beside what it holds (AnnotatedSection): side by side where what it holds has 20rem at least, one
 * under the other otherwise, by the room there is and not the window's (a sheet, a dialog, a panel). The title's column
 * is 11rem in a sheet and follows its room up to 18rem, a side's width (Columns): the same in every part of one place,
 * what they hold taking the rest, its first line (`text-sm`) on the title's where that is a step above the text.
 */
export declare const SECTION_BESIDE: {
    readonly root: "flex flex-wrap gap-x-7 gap-y-4";
    readonly head: "min-w-0 grow basis-[clamp(11rem,28%,18rem)]";
    readonly body: "min-w-0 grow-999 basis-80";
    /** Over what it holds, but where its title is as tall as the text (`deep`). */
    readonly line: "pt-0.5";
};
/** What floats beside its trigger: a popover, a menu, a list of options, a date picker, a panel of notifications. */
export declare const FLOATING = "rounded-xl border border-border bg-surface text-foreground shadow-elevated glass-float glass-opens";
/** What says what a control means, or reads a chart: a Hint, a chart's tooltip, the collapsed sidebar's tip. */
export declare const TOOLTIP = "rounded-lg border border-border bg-surface text-foreground shadow-elevated glass-float";
/** A dialog, the search, a tour's card: what floats over the whole page. */
export declare const DIALOG = "rounded-2xl border border-border bg-surface text-foreground shadow-elevated glass-float glass-opens";
/** A toast, a bar that floats over the page (a selection's actions). */
export declare const TOAST = "rounded-xl border border-border bg-surface text-foreground shadow-elevated glass-float glass-opens";
/** The bar of a phone (AppShell's `phoneBar`): it floats as the others do, but is always there, so nothing is drawn as it comes. */
export declare const PHONE_BAR = "rounded-3xl border border-border bg-surface text-foreground shadow-elevated glass-float";
/** A control of that bar: as high as a thumb, round, its icon as the top bar's. */
export declare const PHONE_BAR_CONTROL = "relative flex h-11 min-w-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2 text-sm font-medium transition-[color,background-color,scale] hover:bg-surface-hover aria-expanded:bg-surface-hover motion-safe:active:scale-[0.97] focus-ring [&>svg]:size-[18px] [&>svg]:shrink-0";
/**
 * What that bar folds away as the page is read down (its `data-small`): it gives its room up as it fades, cut at its edge.
 * A margin taken back around it leaves a badge or a focus ring whole.
 */
export declare const PHONE_BAR_FOLDS = "pointer-events-none -m-1.5 grid shrink-0 grid-cols-[minmax(0,1fr)] overflow-clip p-1.5 transition-[grid-template-columns,opacity,visibility] duration-300 ease-soft *:pointer-events-auto motion-reduce:transition-[opacity,visibility] group-data-small/phone-bar:invisible group-data-small/phone-bar:grid-cols-[minmax(0,0fr)] group-data-small/phone-bar:opacity-0";
/** A row of a menu or of a list of options; what is under the pointer or the keyboard is `bg-surface-hover`. */
export declare const MENU_ROW = "flex cursor-pointer select-none items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm text-foreground outline-none transition-colors";
/** What is behind a dialog, a sheet, the drawer, the search, a tour. Under an ink material, the ink's, and no blur. */
export declare const SCRIM = "bg-neutral-950/40 dark:bg-black/60 backdrop-blur-[2px] glass:bg-[var(--glass-scrim)] inked:bg-(color:--ink-scrim) inked:backdrop-blur-none";
/** The scrim as an SVG fill, where a mask cuts a hole in it (a tour's step). */
export declare const SCRIM_FILL = "fill-black/40 dark:fill-black/60 glass:fill-(--glass-scrim) inked:fill-(--ink-scrim)";
/** What can't be used: half its strength, the pointer saying so. */
export declare const DISABLED = "disabled:cursor-not-allowed disabled:opacity-50";
/**
 * A control that is pressed (a button, an icon button): the pointer, and it gives a little, where motion is allowed, its
 * colours and its size changing in one short transition (a control's own, given after it, wins).
 */
export declare const PRESSABLE = "cursor-pointer transition-[color,background-color,border-color,box-shadow,opacity,scale,translate] motion-safe:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50";
/** What takes the place of another (a spinner, an icon, a word): it fades in as it is put in the page, the other gone at once. */
export declare const FADES_IN = "transition-opacity duration-150 ease-fast starting:opacity-0";
/** On a button or a chip whose width glides to what it now holds (Reshape): that is cut at its edge, never squeezed. */
export declare const RESHAPES = "data-gliding:overflow-hidden data-gliding:*:shrink-0";
/** On a frame whose height glides to what it now holds (Glides, Room): that is cut at its edge. */
export declare const GLIDES = "data-gliding:overflow-y-clip";
/**
 * The arrow that turns as what it opens opens (a row, a section, a list), with `rotate-90` or `rotate-180` once open: one
 * timing everywhere, at once where motion is reduced.
 */
export declare const CHEVRON = "motion-safe:transition-transform motion-safe:duration-200 ease-fast";
/** The × of a toast, a chip, a popover's header. */
export declare const CLOSE_SM = "grid size-6 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground [&>svg]:size-3.5";
/** The × of a dialog, a sheet, an alert. */
export declare const CLOSE_MD = "grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground [&>svg]:size-4";
/** What a state, a figure or a message means. The tones keep their colours in every look. */
export type Tone = 'neutral' | 'positive' | 'negative' | 'warning' | 'info';
/** The tone as text: a figure, an error, a word of state. */
export declare const TONE_TEXT: Record<Tone, string>;
/**
 * The tone's word on a faint ground of its own colour (a soft badge, a chip, an alert's box): 5 % in light, so that
 * the word keeps 4.5:1 on a hovered row too, 10 % in dark (recipes.test.ts measures it).
 */
export declare const TONE_SOFT: Record<Tone, string>;
/** A line in the tone (an outline badge, an alert's border, a field in error). */
export declare const TONE_LINE: Record<Tone, string>;
/** The tone filled, the page's own colour on it (a solid badge, a count, a destructive action). */
export declare const TONE_SOLID: Record<Tone, string>;
/** A dot in the tone (a live state, a row's marker). */
export declare const TONE_MARK: Record<Tone, string>;
/** What each part of a plain table takes in a density. */
export interface TableRecipe {
    table: string;
    head: string;
    body: string;
    /** A row of the head, and a row of the body. */
    headRow: string;
    row: string;
    /** A header cell; what it adds over figures, and over words. */
    headerCell: string;
    headerCellNumeric: string;
    headerCellPlain: string;
    /** A cell, and what it adds for a figure. */
    cell: string;
    cellNumeric: string;
    /** The foot, where totals stand: under a full line, in a weight that sets them apart. */
    foot: string;
}
/**
 * A plain table (Table), part by part, in each density: `regular`, records in a panel; `compact`, the same in small
 * text; `dense`, figures side by side in narrow cells. Written here, not in the component, because the doctor
 * (src/doctor) reads them too: it tells a table an application wrote by hand in these very classes, and which density
 * draws it. Each density written out whole, no object spread into another: a bundle that draws no table drops them.
 * `tight`: the same sizes of text as `regular` in rows half as tall, a line above each, for a long list of figures a
 * page folds away.
 */
export declare const TABLE_DENSITY: Record<'regular' | 'compact' | 'dense' | 'tight', TableRecipe>;
/** The frame a table scrolls sideways in, positioned: it holds all it scrolls. */
export declare const TABLE_FRAME = "relative min-w-0 overflow-x-auto";
/**
 * A heading that stays in sight while the rows scroll under it, in a frame of capped height (Table's `maxHeight`).
 * Its ground hides the rows it stands over: the colour of the panel it is in, as one opaque paint. A panel is the
 * surface at half its strength over the page (a quarter in dark), so the heading paints the page's colour and that
 * same veil of the surface over it; under glass, the card's own veil over the glass's base colour; under an ink
 * material, the card's own colour, opaque. No blur: the design blurs its tiles and what floats, and a heading is neither.
 */
export declare const TABLE_HEAD_STAYS: string;
/** The column a page's parts stand in, one under the other (AppShell's page). A page needs none of its own. */
export declare const PAGE_STACK = "flex flex-col gap-6";
/**
 * The controls that govern what is under them (FilterBar), side by side and wrapping: centred, or their bottoms in a
 * line for fields with a label above. With an end: the controls at the start in one group, the end's in another,
 * pushed apart, the end going under on a phone.
 */
export declare const FILTER_BAR: {
    readonly center: "flex flex-wrap items-center gap-3";
    readonly end: "flex flex-wrap items-end gap-3";
    readonly split: "justify-between";
    readonly start: {
        readonly center: "flex min-w-0 flex-wrap items-center gap-3";
        readonly end: "flex min-w-0 flex-wrap items-end gap-3";
    };
    readonly ends: "flex flex-wrap items-center gap-2";
};
/** Parts side by side (Columns): a grid, at the page's gap or a panel's (compact), one column under its breakpoint. */
export declare const COLUMNS_GRID: {
    readonly page: "grid gap-6";
    readonly compact: "grid gap-4";
};
/** Its columns from each breakpoint, written out whole for Tailwind to find them. The side is 18rem wide. */
export declare const COLUMNS_LAYOUT: {
    readonly halves: {
        readonly md: "md:grid-cols-2";
        readonly lg: "lg:grid-cols-2";
        readonly xl: "xl:grid-cols-2";
    };
    readonly thirds: {
        readonly md: "md:grid-cols-3";
        readonly lg: "lg:grid-cols-3";
        readonly xl: "xl:grid-cols-3";
    };
    readonly 'main-side': {
        readonly md: "md:grid-cols-[minmax(0,1fr)_18rem]";
        readonly lg: "lg:grid-cols-[minmax(0,1fr)_18rem]";
        readonly xl: "xl:grid-cols-[minmax(0,1fr)_18rem]";
    };
    readonly 'side-main': {
        readonly md: "md:grid-cols-[18rem_minmax(0,1fr)]";
        readonly lg: "lg:grid-cols-[18rem_minmax(0,1fr)]";
        readonly xl: "xl:grid-cols-[18rem_minmax(0,1fr)]";
    };
};
/**
 * The same, from a width of the room they have (`COLUMNS_ROOM` around them) in place of the window's: 672, 896 and 1152 px,
 * what the window's leave a page beside its menu.
 */
export declare const COLUMNS_ROOM = "@container w-full min-w-0";
export declare const COLUMNS_ROOM_LAYOUT: {
    readonly halves: {
        readonly md: "@2xl:grid-cols-2";
        readonly lg: "@4xl:grid-cols-2";
        readonly xl: "@6xl:grid-cols-2";
    };
    readonly thirds: {
        readonly md: "@2xl:grid-cols-3";
        readonly lg: "@4xl:grid-cols-3";
        readonly xl: "@6xl:grid-cols-3";
    };
    readonly 'main-side': {
        readonly md: "@2xl:grid-cols-[minmax(0,1fr)_18rem]";
        readonly lg: "@4xl:grid-cols-[minmax(0,1fr)_18rem]";
        readonly xl: "@6xl:grid-cols-[minmax(0,1fr)_18rem]";
    };
    readonly 'side-main': {
        readonly md: "@2xl:grid-cols-[18rem_minmax(0,1fr)]";
        readonly lg: "@4xl:grid-cols-[18rem_minmax(0,1fr)]";
        readonly xl: "@6xl:grid-cols-[18rem_minmax(0,1fr)]";
    };
};
/** Tiles side by side (KpiGrid). */
export declare const KPI_GRID = "grid gap-3 sm:gap-4";
/** Its columns, written out whole for Tailwind to find them: two on a phone, the columns asked from a wide screen up. */
export declare const KPI_GRID_COLUMNS: {
    2: string;
    3: string;
    4: string;
    5: string;
    6: string;
};
