Ink on paper, for the admin interfaces of IOITI's applications: dense pages of figures, tables and states that are read every day and must never be misread. A neutral palette in two themes, one typeface for what is read and one for what is typed exactly, one radius, soft corners, a hairline around every section, and a shadow only on what floats. Colour is spent on meaning: a status, a gain or a loss, the one thing chosen. Everything else is grey.

Three choices combine into a **look**: a theme (`light` or `dark`), an accent (`neutral`, `violet`, `indigo`, `blue`, `bloom`, `lagoon`, `aurora`, `dusk` or `golden`) and a material (`flat`, `glass`, `sticker` or `print`). Neutral and flat are the design itself; the others only add. Every look keeps text at 4.5:1 on every surface.

## Content fundamentals

- **Plain, short, in sentence case.** A page title is a noun ("Orders", "Settings"); its description one sentence that says what is there and in what order: "Every order, newest first." A panel: "Open orders", "Placed today, not sent yet."
- **Buttons say what they do**, with a verb and its object when it is not obvious: "New order", "Refresh", "Pause the imports", "Delete the project". Busy, the button says it: "Saving". Never "OK", "Submit" or "Click here".
- **A state is a word beside its colour, never the colour alone**: `StatusBadge` says Up, Degraded, Down, Unknown, Disabled. A change carries its sign; the colour only repeats it.
- **Figures are written exactly**: a true minus (−3.5%, never a hyphen), a plus on a gain (+12.4%), two decimals for money (€12,480.00, as `formatMoney` writes it), an em dash (—) for a value that is missing. Use `formatMoney`, `formatPercent`, `formatNumber`, `formatRelative` ("2 min ago"): they write them so, and `useFormat()` gives them in the application's locale (French writes −3,5 %, 12 480,00 €, il y a 2 min).
- **Words in the application's language.** English by default; French with `IoitiProvider locale="fr-FR" messages={fr}`, in the same voice: short, plain, in sentence case, a no-break space before « : ; ! ? » and %, the same verbs ("Actualiser", "Nouvelle commande"). The package's words come from its catalogue; an application's own go over them.
- **An empty state says what is not there, why, and what to do**: "No detection rule yet" / "Rules pushed to the repository appear here, with what they detect and where they run." One quiet line in a list: `EmptyText`.
- **An error says what went wrong with what was asked**, under the button that asked: `ErrorText`, in `negative`. A failed refresh keeps what is on screen and says so above it.
- **A toast is a past participle and, if needed, one sentence**: "Settings saved", "Project deleted", "Refreshed".
- **A confirmation names the consequence**: "The project, its 42 files and their history are removed for everyone." / "This cannot be undone."
- No emoji, no exclamation marks, no "Oops". The reader is "you" only when told what to do; the application never says "I" or "we".

## Colour

- **Name a token, never a colour.** Text is `foreground`; secondary text `muted-foreground`; the page `background`; fields, buttons and rows `surface`, under the pointer `surface-hover`; a box nested in a panel `surface-raised`; every line `border`, under the pointer `border-hover`. `check-source` refuses a hex, an `rgba()`, a palette's step (`neutral-500`, `rose-600`) or white and black in a component.
- **Three greys for text, by role**: `foreground` for what is read, `text-secondary` for a label (a field's, a group's heading in a control, a term), `muted-foreground` for what supports it (a caption, a description, a timestamp), and `text-subtle` for a placeholder or a disabled label only.
- **What is selected** is a faint step of the text's own colour, the accent's tint where the look has one; a scrollbar's track shows what is under it (`finish.css`), thin in Firefox.
- **Lines by depth**: rows of a list or a table `border` at 40%, a nested box at 60%, a section at 70%.
- **A tone by recipe** (`src/lib/recipes.ts`): its word (`text-negative`), on a faint ground of its colour (5% in light, 10% in dark, so that the word keeps 4.5:1 on a hovered row), with a line at 30%, or filled with the page's colour on it. Danger is `negative` everywhere, never a rose or a palette's red.
- **Two values for every colour.** Each colour token has a light and a dark value; a component names tokens, so it is right in both themes.
- **Text is 4.5:1** on the grounds its token's note names, in both themes and every accent and material; a mark (a fill that means something, the focus ring, an icon alone) 3:1. The design's one known pair under it: dark `text-subtle` on `surface-hover` (4.44:1). Use `text-subtle` for placeholders and disabled labels only.
- **Primary is ink.** In the neutral look `primary` is near-black on light and near-white on dark, with `primary-foreground` on it. One primary action per page or dialog.
- **The tones keep their colours in every look**: `positive` (a gain, a success), `negative` (a loss, a failure), `warning`, `info` as text; each 4.5:1 on every surface. No accent is green, red, amber, orange or teal, so that they never mean a tone.
- **Text and marks are apart.** A figure is `positive`; a bar of gain is `chart-positive`. Never fill a mark with a text token or write text in a chart token.

### Accents

An accent colours what is **chosen, current or primary**: a filled primary button, a checked box, a switch that is on, the day picked, the page in the menu, a progress, links, the focus ring and one-series charts. It also marks the parts of a sheet or a dialog, the bar beside a `Section`'s title (a `Panel`'s, if asked for) or the tile of its icon. It writes `data-accent="<id>"` on `<html>`, which maps the preset's tokens onto `brand`, `brand-foreground`, `brand-soft`, `brand-text`, `brand-glow` and `brand-wash`, and sets `primary`, `focus-ring` and `chart-series` to them.

- `violet-brand`, `indigo-brand`, `blue-brand`, `bloom-brand`, `lagoon-brand`, `aurora-brand`, `dusk-brand` and `golden-brand` are the fills; white (`…-brand-foreground`) is on them in light, the dark page's ink in dark.
- `…-brand-soft` is the tint of a chosen row or range, and of the tile a `Section`'s icon stands in; `…-brand-text` is the accent as text, 4.5:1 on every surface and on its tint.
- **Bloom** is a printed flyer's colours: the orchid `bloom-brand` on all of the above, and on a filled primary button and the application's mark only, a 110° gradient (`bloom-gradient-1` lilac → `bloom-gradient-2` pink at 50% → `bloom-gradient-3` tangerine) under a fine grain (Textures), with `bloom-brand-fill-foreground` on it. Its tangerine and mustard (`bloom-brand-wash-2`, `bloom-brand-wash-3`) are the backdrop's only, never a mark's or a text's.
- **Lagoon**, **Aurora**, **Dusk** and **Golden hour** (`golden`) are made as Bloom is: `<id>-brand` on all of the above, and on a filled primary button and the mark only a 110° gradient (`<id>-gradient-1` → `-2` at 50% → `-3`) under the same grain, with `<id>-brand-fill-foreground` (the dark page's ink) on it. Lagoon is a sea: cerulean; periwinkle → sky → aqua; under glass sky, aqua and sand. Aurora is the northern lights: fuchsia; sky → violet → magenta; under glass magenta, cyan and violet. Dusk is the sky after sunset: a quiet slate violet; lavender → mauve → peach. Golden hour is the light before it: a dusky rose; gold → apricot → rose; under glass rose, apricot and gold. Their `-wash-2` and `-wash-3`, and the gradients' gold, apricot, aqua and peach, are never a mark's or a text's.
- In a component, keep the neutral classes and add the accent's **after** them: `bg-primary text-primary-foreground accent:bg-brand accent:text-brand-foreground`; on a filled primary control also `accent:bg-(image:--brand-fill) accent:text-brand-fill-foreground`. With the neutral accent nothing changes.

### Glass

`data-material="glass"` on `<html>` turns surfaces to glass **by role**, over a still backdrop of three washes (`glass-tint-1…3`, or the accent's) on `glass-base`, under a faint grain (Textures):

- `glass-bar`: the sidebar and the top bar (`glass-bar` colour), not blurred: they stand on the still backdrop. `glass-card`: a panel, a card (`glass-card`), not blurred, a panel's edge lit at its top (`glass-edge`), a box in it `glass-raised`. `glass-tile`: a figure's tile (`glass-frost`), blurred 24px; in light, lit from above, with a glow of the accent from a corner that changes from tile to tile (`<accent>-brand-tile-glow`). `glass-float`: what floats, popovers, menus, dialogs, toasts, tooltips (`glass-float`), blurred the most (20px, saturate 150%), nearly opaque and **without sheen**: its grey text holds 4.5:1 with black (light) or white (dark) right behind it. As it opens (`glass-opens`, beside `glass-float`), a light goes once along its edge, never over its words.
- The light (`glass-shine`) and the reflection of panels and tiles are corners of a set size: a wide panel is lit as a narrow one.
- Fields, rows and buttons stay solid. A blurred surface never holds a fixed child of its own (what floats from it goes to `document.body`), and never takes white text on ink.
- Under glass, `text-subtle`, `muted-foreground` and `positive` are a step stronger (`glass-text-subtle`, `glass-muted-foreground`, `glass-positive`), and the shadows deeper (`glass-shadow-subtle`, `glass-shadow-elevated`). A dialog's scrim is `glass-scrim`.
- Asked for less transparency or more contrast, glass becomes opaque and the backdrop plain.

### Sticker and Print

`data-material="sticker"` or `"print"` on `<html>` prints the page as a sticker, through the same hooks (`ink.css`): ink outlines (`--ink`, the night blue `#000b24`), a **soft relief falling down and to the left** (`--ink-relief`: the ink at 28%, black at 60% in dark), a die-cut edge round what stands out, on graph paper (`--ink-paper`, its grid `--ink-grid` every 24px) under the accent's washes at a set opacity (none in neutral: plain paper). In dark, the paper is a night blue (`#030a1f`) and the text cream (`#efeee9`). With Golden hour, its gold and rose are the sticker's own colours.

- **Sticker**: `glass-bar` the bars' paper (`--ink-bar`) with a line of ink at their edge. `glass-card` a panel, opaque (`--ink-card`), outlined 1.5px on a soft relief (3px to the left, 4px down, a blur of 10px). `glass-tile` a figure's tile: outlined, its die-cut edge of 3px (`--ink-ring`, the card's colour in light, cream in dark), a deeper relief (6px down, a blur of 14px). `glass-float` what floats, as a tile with the deepest relief (8px down, a blur of 20px); its scrim is `--ink-scrim`, with no blur. As it opens (`glass-opens`), its relief closes under it, from far below what is held over the page. `glass-edge` does nothing.
- **Print** is its quiet form: hairline outlines (the ink at 12–20%), a soft relief under what floats and under a filled control only, no die-cut edge.
- Controls add `inked:` classes after their own and their `accent:` and `glass:` ones: a button, the sidebar's current page, a tab, a segmented control's choice are outlined on their relief (`--ink-control-shadow`; a filled one in the ink itself, `--ink-fill-shadow`), and a button sinks into its relief at a press where motion is allowed; a badge and a chip are outlined.
- Text and its greys are the ink's (`#0a0f1f` in light, cream in dark), the tones a step stronger in light: 4.5:1 on the paper under its strongest wash and a line of its grid.
- Asked for more contrast, every outline is of full ink (cream in dark), on plain paper.

### Charts

- One series: `chart-series`. Things compared, up to four, in this order and never recycled: `chart-compare-1` blue, `-2` orange, `-3` teal, `-4` pink. A fifth is `chart-muted`.
- Gains and losses as marks: `chart-positive`, `chart-negative`. On a heatmap, by size: `chart-gain-1…4` (teal) and `chart-loss-1…4` (red); the small end recedes toward the card, and every cell says its figure in its tooltip.
- A funnel's stages: `chart-funnel-1…5`, one hue stepping in lightness; only the last may recede.
- Grid `chart-grid`, axes `chart-axis`. A chart has a table or a legend for what colour alone would say.

### Code

`code-keyword`, `code-string`, `code-number`, `code-comment`, `code-function`, `code-namespace`, `code-type`, `code-builtin`, `code-operator` on the editor's `surface`, each 4.5:1; `code-selection` behind a selection.

## Type

- **Geist** (`sans`) for everything read; **JetBrains Mono** (`mono`) for what is typed exactly: ids (IT-1042), keys, code, logs, without ligatures or tracking (`->` stays two characters). Both are variable fonts served with the application, nothing from another origin.
- A few sizes, each for a role, the same on every page: `page-title` once a page (PageHeader); `part-title` for a panel, and for a part of a sheet or a dialog (Section), well above the text it heads; `subpart-title` for a part of one of these; `section-title` for what heads a bar of controls or of figures (DataTable, KpiStrip); `figure` for a tile's number.
- **What a user reads or acts on is `body` (14px)**: running text, a row's content, an option of a list or a menu, a tab, a button from `sm` up, a toast's or a notification's words. What is typed in a field is `field-value`: 16px on a phone (a smaller field zooms the page in when it takes the focus), 14px from 640px.
- `small` (12px, in `muted-foreground`) only for what supports it: a caption, a description under a title, a table's head, a tile's label, the help and the error under a field, a timestamp, an inline button (`xs`); `field-label` in `text-secondary`; `badge`; `code` for ids, `code-block` (13px) for code and logs. A screen of data may ask for `small` rows (a `compact` table, a `compressed` list); nothing else is small by default.
- **Nothing under 11px** (`micro`: a count, a key, a chart's tick, an avatar's initials). A size written by hand is 11px, 13px for code, or a display figure of 18px and more: `check-source` refuses any other.
- Headings are set tighter than the text: `tracking-tight-heading` on h1, `tracking-snug` on h3, `tracking-body` on everything else.
- Figures that line up or change share one width: `tabular-nums` in tables, columns, lists of amounts, a chart's readings, counts and timers. A tile's large figure keeps proportional digits.
- A title that may wrap is balanced (`text-balance`), its description `text-pretty`. A title is semibold; a message's title (a toast, an alert) medium; bold only for the page's title and the application's mark. No uppercase labels: sentence case, as the words are written.

## Space and layout

- Every padding and gap is a step of `spacing` (4px); inside a small control, a half step (2px) may align what the eye sees. A page is padded `page-padding` (16px) on a phone and `page-padding-wide` (24px) from 640px; its column stops at `page-max-width` (80rem) unless the page asks the shell to be wide.
- The shell puts `page-gap` (24px) between a page's blocks: a page returns its blocks side by side, with no margins of its own.
- **Every section sits in a `Panel`**: `radius-2xl` corners, a `border` at 70%, `surface` at 50% (25% in dark) over `background`, its body padded `panel-padding` (20px). What is inside a panel has no second card around it; a nested box is a `PanelInset`: `radius-xl`, a fainter border, `surface-raised` at 60% (`glass-raised` under glass).
- A part of a sheet, a dialog or a panel is a `Section`: its title, then what it holds, a line of `border` at 70% between two parts. In a sheet or a dialog a bar of 3px stands beside its title, `foreground` or the accent's `brand`: nothing else has one, but a `Panel` that asks for it (`bar`). Its `icon`, where every part has one, takes the bar's place. Where the description says what is set or read beside it, an `AnnotatedSection`: the title in a column, what it holds in another, one over the other without the room for both.
- Rows of a list or a table are apart by `border` at 40%.
- The top bar is `topbar-height` (56px). On a phone, the shell's one bar (`AppShell`'s `phoneBar`) is as high, `spacing` 4 (16px) from the foot and the sides of the screen, its corners `radius-3xl`, its controls 44px. Controls are `control-height` (40px) at size md, 32px at sm, 24px at xs (inline on a line of text or a row).

## Shape and depth

- **One radius**, `radius` (14px); every corner is a multiple of it, chosen by size: `radius-full` for a badge, a state, a count, a switch, an avatar; `radius-sm` for a key or a tag on a line; `radius-md` for a 24px control, a chip, inline code; `radius-lg` for a 32–48px control, a field, a row of a menu; `radius-xl` for what floats beside its trigger, a toast, a nested box; `radius-2xl` for a section, a card, a dialog. A chart's marks keep their own small corners.
- **One recipe per role** (`src/lib/recipes.ts`): a section and every card that stands as one (`SECTION`: Panel's frame), what floats beside its trigger, a tooltip, a dialog, a toast, a row of a menu, the scrim, the two close buttons (24px in a toast or a chip, 32px in a dialog, a sheet, an alert). A new component names them.
- **A shadow means it floats**: `shadow-elevated` on a dialog, a menu, a popover, a toast, a sheet, the drawer. What sits in the page has a border, no shadow (a chosen card says it with its border). `shadow-subtle` lifts a control a hair. The sign-in card, alone on its page, is the one card that floats.
- **What is above what**: the page's own layers 0–30, what floats in the document's body 50, toasts 55, hints 60, the skip link 70.

## Motion

Calm, the same everywhere, and only where it says what changed: **what stays goes to its new place, what opens comes from where it is, what the hand does is answered under it, what joins or leaves makes room, and the parts of one thing change together.**

- An entrance settles in about 300ms without overshoot (easeSoft, `cubic-bezier(0.22, 1, 0.36, 1)`, 320ms); a quick property change takes easeFast (`cubic-bezier(0.2, 0, 0, 1)`, 200ms; every `transition-*` class, 150ms); **what leaves is quicker** (easeExit, `cubic-bezier(0.4, 0, 1, 1)`, 150ms). A distance is a few pixels.
- Where the look is flat, what floats arrives with springSnappy (stiffness 380, damping 30, mass 0.5) and leaves with easeExit, and a dialog grows from what opened it; a sheet slides with springSheet (400 / 38 / 0.85) in every look. Never a spring or a curve written by hand: take them from `motionTransitions`, or `ease-soft`, `ease-fast`, `ease-exit` in classes.
- **One entrance for each role, and each look moves as what it is made of** (`motionEntrances`). Flat, from 97% of its size: beside its trigger, 4px nearer to it; a dialog, 6px lower; a toast or a bar, 16px from the edge it leaves by. Glass comes forward in its place (from 98.5%, 320ms), a light going once along its edge. A sticker is put down from the upper right, turning by 3° (a dialog, a bar by 1°), its relief closing under it (320ms), and peeled off the same way (200ms). Print is stamped (from 107%, 150ms) and fades away. In every look a tooltip comes from 2px, and a scrim fades.
- **What stays goes to its new place**, in 320ms, and from where it is when asked again meanwhile. A chart whose data moves on: its window, its scale and its points together, a point told by its moment, a bar by its label; another chart's data is drawn at once. A state: its width, its ground and its word in place, a check drawn where its dot was once it has ended well (`Badge done`). What holds a tab's view, a step or a dialog's content glides to its new height, the view coming 14px from its tab's side.
- **A list makes room**: an item that comes fades in as the others glide to give it its place (320ms), one that goes fades where it was (150ms) as they close up, and the list glides to its height; chips that wrap go from line to line. More than 40 items, or most of them new, is another list, drawn at once.
- **A button keeps its shape**: its words give way to the next ones and its width glides to them. In a table, at once.
- **A value goes where it is sent**: a thumb, a range of days, a panel's edge glide to a press or a key in 200ms; dragged, they are under the hand at once. What marks the one chosen (a fill, a cell's bar) goes to the next one chosen, and candles glide to the moment asked, the scale of their prices with them.
- **A search narrows in place**: its rows are there at each letter and never move under the keys; only the edge around them glides. A table's sort, search and pages are drawn at once.
- **Loading becomes the content**: what comes where a skeleton was comes one block after the other, in a frame that glides to its height.
- **A chart answers as one**: a series hidden fades as the others and the scale take its room; the moment read, its line, its dots and its tooltip go together.
- **Counts roll and tones fade**, in badges, chips and tiles, never in the cells of a table; a check that passes in front of the reader is drawn, one that had passed is there.
- **Layers pass along**: after a first hint or card, the next is there at once, from where the one before it was; a popover glides to what it now holds; the toasts that wait show as edges behind the one read.
- **The shell moves as one**: folding, the sidebar's words fade together as its width glides, its entries going to their places; in a trail, only the new step comes.
- **What unfolds makes room**: 320ms open, 150ms shut, by its height and a fade (`motionEntrances.fold`), a message under its field as a row of a table, its chevron turning in 200ms. An alert drawn under a condition of the page's does so by itself; one that comes with its page or its answer is simply there.
- **Finished work opens what it leaves** (`WorkState`): its bar fills to its end, a check is drawn, then the box opens to the result, whose blocks come one after the other, 40ms apart. About 700ms in all, the result in the page and in use from the first moment. Failed or stopped, a fade: nothing is said to be done.
- **What changes by itself says so once, then is still.** A row that comes into a list that polls is marked for 2.4s, on the ground of a hovered row with a 2px bar at its start (`brand`, ink in the neutral look), while the others glide to their place in 320ms; one that leaves fades first. A figure moves the digits that changed alone: up for a rise, down for a fall. The part a link leads to is outlined for as long as a row is marked. What the reader did is no news: it is never marked, and it is made at once in the page, whatever its drawing takes.
- **A dot beats once for each answer** of the server, never for ever: one that pulses all day says the same of a server that has stopped. Once two answers are missing the figures are muted and their age said; after six it is cut off.
- **Once back, a figure says by how much**: after a minute or more in another tab, the first answer says what changed meanwhile ("+€310.20 since 14:02"), in place of the line under the figure, for 8s, longer while pointed at. Never at an ordinary refresh.
- **An action that is done says so where it was asked**: a check drawn beside "Saved" for 1.5s, then the button is itself again.
- **A page comes from where it stands beside the one left**, as the old one fades out (150ms): 12px from below or from above, as in the menu; 14px from the right for a page under it or for the next one, from the left on the way back up or for the one before. Its blocks come one after the other, 40ms apart; any other page rises 6px. The shell stays still and in use.
- **The name of a row grows into the title of the page it opens** (320ms), where both say the same words, and stands there while the record loads. Back and Forward change the page at once, and give it back where it was left, the row marked and its link in focus.
- **What is under the hand is answered there**: one ground goes from row to row under the pointer or the arrows, and the rows never move; the focus ring closes on what takes the focus from the keyboard, from 9px around it to its place, in 200ms.
- **What is held follows the hand, and goes on from there.** An item put in order is under the pointer while the others make it room, and settles once let go of; a toast pushed away goes on its way, or comes back; a stretch dragged across a chart becomes its scale. Escape gives a drag up, and what a drag does the keys do too.
- **Undo puts it back where it was**, marked as the part one is led to: one looks for it. It is the one thing the reader did that is marked.
- **What is written is followed to its end at once**, never in a glide that lags behind; the reader who scrolls up is left alone.
- **Charts over the same time are read together**: one moment, its line and its figures in each, and the rows that happened then lit, on the ground of a hovered row; a row pointed at is read in the charts. No row lit scrolls the page.
- **A day is played again** (`Playback`): what is to come is faint, a line and dots go along it, and the rows are lit as they happen. It never starts by itself; motion reduced, it goes from point to point.
- **The whole stays under the stretch shown** (`overview`): held by its middle, the window moves along; by an edge, it widens; the charts follow the hand.
- **A panel opens large from its place** (320ms), the same one, over the page, and goes back quicker (200ms).
- **What goes on out of sight fades there**: a table or code wider than its room, over 24px on the side where there is more, at rest too, but while the keyboard's focus is on it.
- A change of look is one cross-fade of the whole page (260ms).
- **Reduced when asked**: movement goes, fades stay (a row's mark, an outline), loops (spinners, pings) and beats stop. A click is answered at once; an animation never delays what was asked.

## Focus and interaction

- **One focus ring**, `focus-ring`, 2px solid, 2px away, on everything that takes the keyboard's focus. No component draws its own. A field that takes text has none: its caret and its border, which darkens on focus (to `brand` with an accent), show it.
- **What leads somewhere is a link** (`ButtonLink`, `TextLink`, `href` on menu items and tabs), even when it looks like a button: it opens in another tab with ⌘ or Ctrl. Only actions are buttons.
- **A `Hint`, never a `title`**, says what a control means or why it is disabled: shown on hover, keyboard focus and tap, read by screen readers.
- Every control is named: an icon alone has its label (`IconButton`), a field its label (`Field`), a table its name.
- **One dialog at a time**, drawn in the document's body, keeping the focus and giving it back. A review step goes inside the dialog it reviews.
- **Pressed, a button gives a little** (to 97%, where motion is allowed), under a finger as by its own key; a row, an option or a tab never moves, it lights up. Everything that acts shows the pointer. Busy, a button spins and says what it does.
- **What is done again and again has a key** (`shortcut`), two or three a page: `?` lists them in the buttons' words, and Alt held shows each at the corner of its button.
- **Disabled is half its strength** (50%), with a Hint that says why.

## Iconography

- **lucide-react**, line icons at their 2px stroke, in `currentColor`, so an icon takes its text's colour. No emoji, no filled or duotone sets, no icon fonts.
- An icon is as tall as the words beside it: 12px in an xs button, 14px in sm, 16px in md and in a row of a menu, 20px in lg (Button sizes it); the shell's own (the top bar, the menu) are 18px. The same glyph in the same role is one size everywhere. Alone, it sits in an `IconButton` with a label.
- An icon never carries meaning alone: a status has its word, a check its label for screen readers.
- The application's mark is a monogram in a `radius-lg` square, `foreground` with `background` letters, the accent's fill (or Bloom's gradient) where there is one (`AppBrand`). Logos holds the favicon drawn so.

## Using the components

The components are ioiti-ui's, live: `window.IoitiUI` (React 19.3, both in `components/lib`). Wrap an application in `IoitiProvider` (theme, reduced motion, the application's name in every tab's title) and give it a `LinkProvider` for its router; `ToastProvider` shows toasts. Pages are made of `PageHeader`, `Panel`, `KpiGrid` / `KpiTile` (a `KpiStrip` under them), `StatusHistory`, `Table`, `Field` and the rest; the shell is `AppShell`, with the application's menu. Read each component's card for what it takes.

The stylesheet is Tailwind CSS 4: the tokens are classes (`bg-surface`, `text-muted-foreground`, `border-border`, `text-positive`, `bg-brand`), with the `dark:`, `accent:`, `glass:` and `inked:` variants. The theme is `.dark` on `<html>` (here, `data-theme="dark"` sets it).

## Not synced

- Values the token format cannot hold stay in `components/bundle.css`: the glass blurs and composite shadows (`--glass-blur`, `--glass-tile-blur`, `--glass-card-shadow`, `--glass-edge-shadow`, `--glass-float-shadow`, `--glass-glow`, `--glass-sheen`, `--glass-reflection`, `--glass-tile-light`, `--glass-tile-glow`), the light along the edge of what opens (`--glass-light`), the backdrop's layers (`--glass-backdrop`), its grain and its `--glass-grain-opacity`, the gradient accents' `--brand-fill` and grain, the ink materials' tokens (`--ink-*`, `ink.css`), and the motion curves (`--ease-soft`, `--ease-fast`, `--ease-exit`).
- The radius scale is derived: the classes compute `rounded-*` from `radius`, so change `radius` to change them all; `radius-sm…4xl` record the results.
- Not in the bundle: the code editors (`ioiti-ui/code`, CodeMirror), the candlestick chart (`ioiti-ui/candles`, Lightweight Charts), the React Router adapter (`ioiti-ui/react-router`) and the Vite plugin. Components without a card are still in `window.IoitiUI`.
