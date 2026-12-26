import { ACCENTS, CodeBlock, LookPicker, MATERIALS, PageHeader, Panel, ThemeToggle, useTheme } from 'ioiti-ui'
import accentsCss from 'ioiti-ui/accents.css?raw'
import designCss from 'ioiti-ui/design.css?raw'
import glassCss from 'ioiti-ui/glass.css?raw'
import themeCss from 'ioiti-ui/theme.css?raw'
import tokensCss from 'ioiti-ui/tokens.css?raw'

import { Demo, Rule } from '../parts'
import { lookTokens, valueOf } from '../tokens'

const SHEETS = [tokensCss, themeCss, accentsCss, glassCss, designCss]

/**
 * An accent as the stylesheets give it, drawn whatever the look shown: a filled button (its gradient where it
 * has one, without the grain, which is the page's), a chosen item, a link.
 */
function AccentPreview({ accent, theme }: { accent: string; theme: 'light' | 'dark' }) {
  const tokens = lookTokens(SHEETS, { theme, accent, material: 'flat' })
  const value = (name: string) => valueOf(tokens, name)
  const neutral = accent === 'neutral'
  const filled = value('--brand-gradient')
    ? { background: value('--brand-gradient'), color: value('--brand-fill-foreground') }
    : { background: value('--brand'), color: value('--brand-foreground') }
  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-border p-3" style={{ background: value('--surface'), color: value('--foreground') }}>
      <p className="text-[11px] font-medium" style={{ color: value('--muted-foreground') }}>
        {accent}, {theme}
      </p>
      <span
        className="inline-flex h-8 w-fit items-center rounded-lg px-3 text-xs font-medium"
        style={neutral ? { background: value('--text-primary'), color: value('--bg') } : filled}
      >
        Save
      </span>
      <span className="inline-flex h-8 items-center rounded-lg px-2.5 text-xs" style={neutral ? { background: value('--surface-hover') } : { background: value('--brand-soft'), color: value('--brand-text') }}>
        The page shown
      </span>
      <span className="text-xs underline underline-offset-2" style={{ color: neutral ? undefined : value('--brand-text') }}>
        A link
      </span>
    </div>
  )
}

export function Themes() {
  const { theme, accent, material } = useTheme()
  return (
    <>
      <PageHeader
        title="Themes"
        description="Three choices, each with the others: light or dark, an accent, a material (flat, glass, sticker or print). Neutral and flat are the design as it was."
      />

      <Panel title="Shown now" description="Every page of the gallery, with every component, in what is chosen here or with the palette button of the top bar.">
        <p className="text-sm">
          <span className="font-medium">{theme}</span>, the <span className="font-medium">{accent}</span> accent, the{' '}
          <span className="font-medium">{material}</span> material.
        </p>
      </Panel>

      <Demo
        id="look-picker"
        title="The accent and material picker"
        description="Beside the theme's button. A choice shows at once and is kept in the browser, under the application's key; until one is made, the page shows the application's."
        names={['LookPicker']}
      >
        <LookPicker />
        <ThemeToggle />
      </Demo>

      <Panel
        title="The accents"
        description="Neutral is ink, as the design was. A preset puts its colour on what is chosen, current or primary, on links, the focus ring and one-series charts; the tones of gain, loss and warning keep theirs, which is why no preset's colour is green, red, amber, orange or teal. Bloom, Lagoon, Aurora, Dusk and Golden hour are grainy gradients: a colour of their own on all of these, the gradient itself on a filled button and the application's mark, and under glass three washes as the backdrop. Bloom is a printed flyer, Lagoon a sea, Aurora the northern lights, Dusk the sky after sunset, Golden hour the light before it; the gradients' warm and green-blue colours are never a mark's."
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {ACCENTS.flatMap((preset) => (['light', 'dark'] as const).map((mode) => <AccentPreview key={`${preset}-${mode}`} accent={preset} theme={mode} />))}
        </div>
      </Panel>

      <Panel
        title="The glass material"
        description="Translucent surfaces over a still backdrop of colour washes and a faint grain, a light across each panel and the colour around it in its far corner, of a set size, deeper shadows. Fields, rows and buttons stay solid."
      >
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Rule title="glass-bar">The sidebar and the top bar: translucent over the still backdrop, unblurred, a light on their edge.</Rule>
          <Rule title="glass-card">Panels and cards: the same, unblurred, with a hairline and a soft shadow.</Rule>
          <Rule title="glass-tile">
            A figure's tile: frosted and blurred; in light, lit from above, with a glow of the accent from a corner that
            changes from tile to tile.
          </Rule>
          <Rule title="glass-edge">An edge lit at its top, fading to the hairline at its bottom: on a panel and a tile.</Rule>
          <Rule title="glass-float">
            What floats over the page, blurred the most and nearly opaque: its text holds 4.5:1 whatever is behind it.
            Popovers, menus, dialogs over a lighter scrim, toasts, tooltips, the drawer.
          </Rule>
          <Rule title="glass-opens">
            Beside glass-float on what opens (not a tooltip): a light going once along its edge as it comes, never over its
            words.
          </Rule>
        </ul>
        <p className="mt-4 text-sm text-muted-foreground">
          Asked for less transparency or more contrast, the browser gets opaque surfaces and no blur.
        </p>
      </Panel>

      <Panel
        title="The ink materials"
        description="A printed sticker: ink outlines, a soft relief falling down and to the left, a die-cut edge round what stands out, on graph paper with the accent's washes. Sticker is the whole of it; Print its quiet form. In dark, the paper is a night blue and the text cream. With Golden hour, its gold and rose are the sticker's own colours."
      >
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Rule title="glass-bar">The sidebar and the top bar: their own paper, a line of ink at their edge (a hairline in Print).</Rule>
          <Rule title="glass-card">Panels and cards: opaque, outlined in ink on a soft relief; in Print, a hairline and no relief.</Rule>
          <Rule title="glass-tile">A figure's tile: outlined, its die-cut edge, a deeper relief; in Print, a hairline.</Rule>
          <Rule title="glass-float">
            What floats over the page: as a tile, the deepest relief, its scrim with no blur. In Print, a hairline on a
            soft relief.
          </Rule>
          <Rule title="glass-opens">
            Beside it on what opens: in Sticker, its relief closing under it as it is put down. In Print, nothing.
          </Rule>
          <Rule title="inked:">
            A control's outline, its relief and its press: a button, the sidebar's current page, a tab, a segmented
            control's choice, a badge, a chip. A press sinks it into its relief where motion is allowed.
          </Rule>
          <Rule title="glass-edge">Nothing: an ink outline has no light on its edge.</Rule>
        </ul>
        <p className="mt-4 text-sm text-muted-foreground">
          Asked for more contrast, every outline is of full ink, on plain paper.
        </p>
      </Panel>

      <Panel title="The application's own" description="Given to the Vite plugin, written on the page before its first paint; a person's choice wins over it.">
        <CodeBlock language="ts" code={`// vite.config.ts
ioiti({ themeStorageKey: 'my-app.theme', accent: 'violet', material: 'glass' })
// or a sticker in golden hour
ioiti({ themeStorageKey: 'my-app.theme', accent: 'golden', material: 'sticker' })

// The top bar, with the picker beside the theme's button (without it, every person sees the application's)
<AppShell menu={MENU} pathname={pathname} topBarEnd={<><LookPicker /><ThemeToggle /></>}>`} />
      </Panel>

      <Panel title="In a component" description="The rules that keep every look right, and the design as it was.">
        <ul className="grid gap-4 sm:grid-cols-2">
          <Rule title="The accent after the neutral classes">
            What is chosen, current or primary keeps its classes and adds the accent's after them:
            bg-neutral-900 dark:bg-white accent:bg-brand accent:text-brand-foreground. A filled, primary control
            takes the accent's gradient too, where it has one: accent:bg-(image:--brand-fill)
            accent:text-brand-fill-foreground. Neutral changes nothing.
          </Rule>
          <Rule title="A surface's material by its role">
            glass-bar, glass-card, glass-tile or glass-float (and glass-edge, or glass-opens on what opens) after the
            surface's own classes; they do nothing until the material is glass, sticker or print. A control adds its
            inked: classes after its own.
          </Rule>
          <Rule title="No blur over a fixed child">
            A blur makes an element the containing block of its fixed children, and the end of the blur of what floats
            inside it: the tiles and what floats blur, and none holds a layer of its own (it goes to
            document.body); never on a white text on ink.
          </Rule>
          <Rule title="Every look, checked">
            The gallery's tests hold text at 4.5:1 and marks at 3:1 on every surface of the {2 * ACCENTS.length * MATERIALS.length} looks, glass over its
            backdrop's strongest colours, a grain at its strongest speck, the ink's paper under its strongest wash and a
            line of its grid; a look's tokens are in its own file, in blocks of one selector.
          </Rule>
        </ul>
      </Panel>
    </>
  )
}
