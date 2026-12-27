import { motion } from 'framer-motion'
import {
  accentName,
  ACCENTS,
  Button,
  cn,
  CodeBlock,
  Columns,
  IconButton,
  Meter,
  motionTransitions,
  PageHeader,
  Panel,
  SelectMenu,
  Switch,
  TextLink,
  ThemeToggle,
  useMessages,
  useTheme,
  useToast,
} from 'ioiti-ui'
import { MousePointerClick } from 'lucide-react'
import { useState } from 'react'

import { useGalleryMotion } from '../motion-context'
import { Demo, Rule } from '../parts'
import AnAnswer from '../components/ai/follow-end/an-answer'
import ButtonOwnKey from '../components/actions/button/own-key'
import UnderACondition from '../components/feedback/alert/under-a-condition'
import TableNarrow from '../components/tables/table/narrow'
import ReadTogether from '../components/charts/chart-group/read-together'
import SentToAMoment from '../components/charts/candlestick-chart/sent-to-a-moment'
import AStretch from '../components/charts/line-chart/a-stretch'
import AChange from '../components/charts/topology-map/a-change'
import InATable from '../components/feedback/undo-toast/in-a-table'
import SortColumns from '../components/choices/sortable-list/columns'
import WorkStateReport from '../components/states/work-state/report'
import { PiecesScene, SweepScene } from './HoldScenes'
import { ChartsScene, HandScene, LooksScene, OpeningScene, SizesScene, StatesScene } from './LivingScenes'
import {
  ButtonsScene,
  CountsScene,
  LayersScene,
  LegendScene,
  LoadingScene,
  RoomScene,
  SearchScene,
  ShellScene,
  ValuesScene,
  WorkScene,
} from './TogetherScenes'
import { DoneScene, FigureScene, FreshnessScene, LandingScene, RolesScene, RowsScene } from './MotionScenes'
import { AlongScene, DayScene, LargeScene, OnceBackScene, SentMarksScene } from './TimeScenes'

const USES: Record<keyof typeof motionTransitions, string> = {
  springGentle: 'A dialog growing in, the arcs and the steps of a chart to their new size: about 400 ms, no overshoot.',
  springSmooth: 'For a card of your own: the slightest organic settle.',
  springSnappy: 'A button pressed, the ground of the row under the hand, what floats arriving where the look is flat: about 200 ms.',
  springMorph: 'A shared layout (layoutId): the ground of the tab, or of the choice, that is chosen.',
  springResponsive: 'A pull returning, at the end of a gesture: the one tiny overshoot.',
  springSoft: 'For a value of your own that follows another (useSpring).',
  easeSoft: 'What stays and goes to its new place, what unfolds, what fades in: 320 ms, Apple\'s emphasised curve.',
  easeFast: 'Quick property changes: 200 ms. Every CSS transition takes its curve, at 150 ms.',
  springSheet: 'A sheet or the drawer sliding in and out, the sidebar folding: about 270 ms, no overshoot.',
  easeExit: 'Whatever leaves: 150 ms, quicker than it came, accelerating away.',
}

function Mover({ name }: { name: keyof typeof motionTransitions }) {
  const [far, setFar] = useState(false)
  return (
    <div className="flex items-center gap-4">
      <Button size="sm" variant="outline" onClick={() => setFar((value) => !value)} className="w-40 shrink-0 justify-start">
        {name}
      </Button>
      <div className="relative h-8 flex-1 rounded-lg bg-surface-raised/50">
        {/* Its way, the track less the square and its margins: from 0% to 100% of it, which framer-motion mixes.
            From 0.25rem to calc(100% - 1.75rem), it jumped there and came back from 100rem. */}
        <div className="absolute inset-y-1 left-1 right-7">
          <motion.div
            className="absolute top-0 size-6 rounded-md bg-foreground"
            initial={false}
            animate={{ left: far ? '100%' : '0%' }}
            transition={motionTransitions[name]}
          />
        </div>
      </div>
      <p className="hidden w-80 shrink-0 text-xs text-muted-foreground lg:block">{USES[name]}</p>
    </div>
  )
}

// The same curves in the stylesheets (ioiti-ui/motion.css), as Tailwind utilities.
const CURVES = [
  { name: 'ease-soft', use: 'easeSoft\'s: a fade, what arrives (a page, content after its skeleton).' },
  { name: 'ease-fast', use: 'easeFast\'s: every transition-* class takes it, a hover, a colour.' },
  { name: 'ease-exit', use: 'easeExit\'s: what leaves.' },
] as const

function CssMover({ name, use }: (typeof CURVES)[number]) {
  const [far, setFar] = useState(false)
  return (
    <div className="flex items-center gap-4">
      <Button size="sm" variant="outline" onClick={() => setFar((value) => !value)} className="w-40 shrink-0 justify-start font-mono">
        {name}
      </Button>
      <div className="relative h-8 flex-1 rounded-lg bg-surface-raised/50">
        <div
          className={cn(
            'absolute top-1 size-6 rounded-md bg-foreground motion-safe:transition-[left] motion-safe:duration-300',
            name,
            far ? 'left-[calc(100%-1.75rem)]' : 'left-1',
          )}
        />
      </div>
      <p className="hidden w-80 shrink-0 text-xs text-muted-foreground lg:block">{use}</p>
    </div>
  )
}

/** The theme and the accent, chosen here: the whole page changes in one cross-fade. */
function LookTrial() {
  const { accent, setAccent } = useTheme()
  const { look } = useMessages()
  return (
    <div className="flex flex-wrap items-center gap-2">
      <ThemeToggle />
      <SelectMenu
        aria-label="Accent"
        value={accent}
        onChange={(value) => setAccent(ACCENTS.find((each) => each === value) ?? accent)}
        options={ACCENTS.map((value) => ({ value, label: accentName(value, look) }))}
        className="w-44"
      />
    </div>
  )
}

const RATIOS = [0.2, 0.55, 0.9]

/** What moves within a page: a value, a toast, a control pressed. */
function Moments() {
  const toast = useToast()
  const [step, setStep] = useState(0)
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="space-y-3">
        <Meter ratio={RATIOS[step]} label="A share of the limit" scale={['0', '100 %']} />
        <Button size="sm" variant="outline" onClick={() => setStep((value) => (value + 1) % RATIOS.length)}>
          Another share
        </Button>
      </div>
      <div className="flex flex-wrap items-start gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            toast({ title: 'Export requested' })
            toast({ title: 'Export ready', tone: 'info' })
          }}
        >
          Two toasts in a row
        </Button>
        <IconButton label="An icon button, which gives when pressed" hint="Pressed, it gives" icon={<MousePointerClick />} />
      </div>
      <p className="text-sm text-muted-foreground sm:col-span-2">
        What arrives where a skeleton was fades in; what was there already is shown as it is:{' '}
        <TextLink href="/patterns/states">Empty, loading, failed</TextLink> shows both.
      </p>
    </div>
  )
}

export function Motion() {
  const { reduced, setReduced } = useGalleryMotion()
  return (
    <>
      <PageHeader
        title="Motion"
        description="Calm, and only where it says something. Play each, then again with motion reduced, as a system may ask."
        actions={<Switch label="Motion reduced" checked={reduced} onChange={setReduced} />}
      />

      <Demo
        id="charts"
        title="A chart whose data moves on"
        description="What was there goes to its new place: the window, the scale and the points together, in 320 ms. What comes enters by the edge, what goes leaves by the other. Another chart's data is drawn at once."
        names={['LineChart', 'BarChart', 'FanChart', 'Sparkline', 'StatCard']}
        className="block"
      >
        <ChartsScene />
      </Demo>

      <Columns>
        <Demo
          id="state"
          title="A state that changes"
          description="It becomes the next one in its place: its width, its ground and its words together. Ended well, a check is drawn where its dot was. A state that comes into the top bar unfolds there."
          names={['Badge', 'StatusBadge', 'RequestStatus', 'StateChip']}
          className="block"
        >
          <StatesScene />
        </Demo>
        <Demo
          id="figure"
          title="A figure that changes"
          description="The digits that changed move alone, one step: up for a rise, down for a fall. A digit more opens its place. The tiles of a QueryState that polls do so by themselves."
          names={['AnimatedNumber', 'SignedValue']}
          className="block"
        >
          <FigureScene />
        </Demo>
      </Columns>

      <Demo
        id="work"
        title="Finished work opens its report"
        description="Its bar fills to its end and a check is drawn, then the box opens to the result, whose blocks come one after the other: 700 ms in all, the result in the page from the first moment. Stop it, and nothing is said to be done."
        names={['WorkState', 'ProgressBar']}
        className="block"
      >
        <WorkStateReport />
      </Demo>

      <Demo
        id="row"
        title="A row opens its page"
        description="Press an order: its name goes to the title of its page and grows into it, where both say the same words. It stands there while the order is asked for. Then come Back: this page is where you left it, the row marked, its link in focus."
        names={['TextLink', 'PageHeader', 'AppShell']}
        className="block"
      >
        <OpeningScene />
      </Demo>

      <Panel
        id="page"
        className="scroll-mt-14"
        title="Changing page"
        description="The page left fades out in 150 ms as the new one comes from where it stands beside it, its blocks one after the other; the sidebar and the top bar stay as they are, and in use."
      >
        <div className="space-y-4 text-sm">
          <p className="text-muted-foreground">
            From below or from above, as in the menu; from the right for a page under the one left, or the next one; from
            the left on the way back up, or for the one before. Any other rises 6 px. A change of the query alone, a page's
            own updates, Back and Forward, and a browser without view transitions change the page at once. What is fixed
            over the page stays above it while it changes: a dialog, a sheet, the drawer, the toasts. Where motion is
            reduced, the new page fades in without moving.
          </p>
          <p className="flex flex-wrap gap-x-4 gap-y-2">
            <span className="text-muted-foreground">Try it:</span>
            <TextLink href="/foundations/type">Type, above this page</TextLink>
            <TextLink href="/foundations/conventions">Conventions, below it</TextLink>
            <TextLink href="/patterns/list/2026-0160">An order, whose neighbours come from their sides</TextLink>
            <TextLink href="?query=another">This page, another query (nothing moves)</TextLink>
          </p>
          <CodeBlock language="tsx" code={`// React Router: nothing to do, its changes of page are React transitions.
<RouterAppShell menu={MENU} />

// Another router: give AppShell the new address in a transition.
startTransition(() => setPathname(next))`} />
        </div>
      </Panel>

      <Demo
        id="size"
        title="What changes size"
        description="A tab's view comes from its tab's side as the other fades. A part opens in 320 ms and shuts in 150, a message makes room for itself, and what holds them glides to its new height, where it jumped."
        names={['Tabs', 'TabPanel', 'Field', 'Disclosure', 'Accordion', 'Dialog', 'StepPanels']}
        className="block"
      >
        <SizesScene />
      </Demo>

      <Columns>
        <Demo
          id="hand"
          title="What is under the hand"
          description="Open a list, and go over it with the pointer or the arrows: one ground goes from row to row, and the rows never move. Press Tab: the ring closes on what takes the focus."
          names={['DropdownMenu', 'SelectMenu', 'MultiSelect', 'Combobox', 'SplitButton', 'SpotlightSearch']}
          className="block"
        >
          <HandScene />
        </Demo>
        <Panel title="Within a page" description="A value slides to its place, a toast leaves before the next one comes, a control gives when pressed.">
          <Moments />
        </Panel>
      </Columns>

      <Columns>
        <Demo
          id="room"
          title="A list makes room"
          description="What joins fades in as the others give it its place; what leaves fades where it was as they close up. The list is as it is now from the first moment."
          names={['MultiSelect', 'ChangeList', 'CheckList', 'FileUpload', 'FilterBar', 'AvatarGroup']}
          className="block"
        >
          <RoomScene />
        </Demo>
        <Demo
          id="buttons"
          title="A button keeps its shape"
          description="Its words give way to the next ones in its place, and its edge glides to them. Drag the thumb to its end: the check is drawn there."
          names={['Button', 'CopyButton', 'InlineEdit', 'DragToConfirm']}
          className="block"
        >
          <ButtonsScene />
        </Demo>
        <Demo
          id="values"
          title="A value goes where it is sent"
          description="Press on the track, or use the arrows: the thumb goes there. Drag it, and it is under the hand."
          names={['Slider', 'RangeSlider', 'Calendar', 'ResizablePanels']}
          className="block"
        >
          <ValuesScene />
        </Demo>
        <Demo
          id="search"
          title="A search narrows in place"
          description="The rows are there at each letter, and never move under the keys. Only the edge of the list glides to them."
          names={['Combobox', 'SpotlightSearch', 'MultiSelect']}
          className="block"
        >
          <SearchScene />
        </Demo>
        <Demo
          id="loading"
          title="Loading becomes the content"
          description="What comes where a skeleton was comes one block after the other, and the panel glides to its height."
          names={['QueryState', 'DataTable', 'PageHeader', 'Avatar']}
          className="block"
        >
          <LoadingScene />
        </Demo>
        <Demo
          id="counts"
          title="Counts and tones follow"
          description="The digits of a count roll, a tone fades to the next, and a check that passes in front of you is drawn. Never in the cells of a table."
          names={['KpiTile', 'CheckList', 'ProgressBar', 'SelectionBasket']}
          className="block"
        >
          <CountsScene />
        </Demo>
      </Columns>

      <Demo
        id="legend"
        title="A chart answers as one"
        description="A series left out fades as the others take its room, and comes back where it is. The line of the moment read goes with its tooltip."
        names={['LineChart', 'ChartLegend', 'DonutChart', 'ActivityHeatmap']}
        className="block"
      >
        <LegendScene />
      </Demo>

      <Demo
        id="agent"
        title="Work is written as it comes"
        description="A step comes under the one before it, the line grows to it, and its spinner ends in a check. What the agent was doing gives way to its first words."
        names={['AIAgentActivity', 'AIResponse', 'PromptComposer']}
        className="block"
      >
        <WorkScene />
      </Demo>

      <Columns>
        <Demo
          id="pass"
          title="Layers pass along"
          description="Go over the icons: after the first hint, the next ones are there at once, from where the last one was. The popover glides to what it holds, and the toasts that wait show behind the first."
          names={['Hint', 'Tooltip', 'PeekLink', 'Popover', 'ToastProvider']}
          className="block"
        >
          <LayersScene />
        </Demo>
        <Demo
          id="shell"
          title="The shell moves as one"
          description="Fold the sidebar: its words go together as it narrows. A step further, and only what is new in the trail comes."
          names={['Sidebar', 'Breadcrumb', 'Stepper']}
          className="block"
        >
          <ShellScene />
        </Demo>
      </Columns>

      <Demo
        id="look"
        title="Each look moves its own way"
        description="What opens over the page moves as what it is made of. Choose a material, then open each: the whole gallery takes it, and keeps it."
        names={['motionEntrances', 'LookPicker']}
        className="block"
      >
        <LooksScene />
      </Demo>

      <Demo
        id="layers"
        title="What opens over the page"
        description="One entrance for each role, the same in every component, in the look shown. Press one: it comes, stays a moment, and leaves quicker than it came."
        names={['motionEntrances']}
        className="block"
      >
        <RolesScene />
      </Demo>

      <Columns>
        <Demo
          id="rows"
          title="What comes by itself"
          description="A list or a table that polls, given live: the row that comes is marked for 2.4 s, the others glide to their place, the one that leaves fades first. What the reader does is made at once."
          names={['LiveList', 'Table', 'DataTable']}
          className="block"
        >
          <RowsScene />
        </Demo>
        <Demo
          id="landing"
          title="Where one is led"
          description="The part a link names is outlined for a moment, a row marked as one that came. AppShell does it for the address, landOn for what a page brings one to."
          names={['landOn']}
          className="block"
        >
          <LandingScene />
        </Demo>
        <Demo
          id="freshness"
          title="Whether it is live"
          description="One beat for each answer of the server, and none by itself. Stop it: after two missing answers the figures are muted and their age said, after six it is cut off."
          names={['Freshness', 'QueryState']}
          className="block"
        >
          <FreshnessScene />
        </Demo>
        <Demo
          id="done"
          title="An action that is done"
          description="Its check is drawn beside “Saved” for a moment, then the button is itself again, its width the same throughout. The bar of unsaved changes says as much before it leaves."
          names={['Button', 'CopyButton', 'SaveBar']}
          className="block"
        >
          <DoneScene />
        </Demo>
      </Columns>

      <Demo
        id="stretch"
        title="A stretch of a chart"
        description="Drag across it: the scales glide to that stretch, the value axis fitting what is in sight. A finger holds still first; the keys are Shift and the arrows, then Enter. The button, a double click or Escape gives the whole back."
        names={['LineChart']}
        className="block"
      >
        <AStretch />
      </Demo>

      <Demo
        id="together"
        title="Charts read together"
        description="Point at one: the same moment is read in all of them, their lines and figures with it. A stretch dragged in one is shown by all."
        names={['ChartGroup']}
        className="block"
      >
        <ReadTogether />
      </Demo>

      <Demo
        id="map"
        title="A map that lives"
        description="Its cards glide to their places, their links with them at each frame. One that comes fades in as its link is drawn to it; a state that changes marks its card once."
        names={['TopologyMap']}
        className="block"
      >
        <AChange />
      </Demo>

      <Columns>
        <Demo
          id="undo"
          title="Undo puts it back"
          description="The row leaves at once and the others close up. Undone, it is back in its place, and marked: one looks for it."
          names={['useRemoval', 'UndoToast']}
          className="block"
        >
          <InATable />
        </Demo>
        <Demo
          id="sort"
          title="Put in order by hand"
          description="Take one by its grip: it is under the hand, the others make it room, and it settles once let go of. Or the arrows, Home and End, with the grip in focus."
          names={['SortableList']}
          className="block"
        >
          <SortColumns />
        </Demo>
        <Demo
          id="follow"
          title="Followed to its end"
          description="The view keeps to the foot as the words come. Scroll up, and it lets go; Latest glides back."
          names={['FollowEnd', 'LogViewer']}
          className="block"
        >
          <AnAnswer />
        </Demo>
        <Demo
          id="sweep"
          title="A toast swept away"
          description="Push it sideways, or down: it goes on its way. Let go of too soon, it comes back. Its time stops while it is held."
          names={['Toast', 'UndoToast']}
          className="block"
        >
          <SweepScene />
        </Demo>
        <Demo
          id="pieces"
          title="The same, in your own markup"
          description="What unfolds under a button of yours, what takes another's place, a list one adds to: one component each, which draw nothing of their own."
          names={['Fold', 'Views', 'ItemList']}
          className="block"
        >
          <PiecesScene />
        </Demo>
      </Columns>

      <Demo
        id="candles"
        title="Candles sent to a moment"
        description="Choose a moment of the week: the chart glides there, its prices' scale with it, stepping back first when it is far, so that one sees where one goes. Take it in hand, and it stops."
        names={['CandlestickChart']}
        from="ioiti-ui/candles"
        className="block"
      >
        <SentToAMoment />
      </Demo>

      <Demo
        id="back"
        title="By how much, once back"
        description="Its tab hidden for a minute or more, a page has moved without you. At the first answer, each figure says by how much, in place of the line under it: for eight seconds, longer while you point at it. Never at an ordinary refresh."
        names={['KpiTile', 'KpiStrip']}
        className="block"
      >
        <OnceBackScene />
      </Demo>

      <Columns>
        <Demo
          id="says"
          title="A message makes room"
          description="Drawn under a condition of the page, nothing around it: what is below glides down as it comes, and up as it goes. One that was there with its page does not move."
          names={['Alert', 'ErrorText']}
          className="block"
        >
          <UnderACondition />
        </Demo>
        <Demo
          id="beyond"
          title="More past the edge"
          description="A table wider than its room fades out on the side where there is more. Scroll it: each side fades as it hides something, and is whole at the end. A cell the keys reach is brought past the fade."
          names={['Table', 'DataTable', 'Matrix', 'CodeBlock']}
          className="block"
        >
          <TableNarrow />
        </Demo>
      </Columns>

      <Demo
        id="sent"
        title="A mark sent to what is chosen"
        description="Choose another range, another cell: the fill, the bar and the ring of the best one go there. An hour passes, and the strip moves along by its block. The file saved, its button says so."
        names={['DateRangeFilter', 'Matrix', 'StatusHistory', 'ExportButton']}
        className="block"
      >
        <SentMarksScene />
      </Demo>

      <Demo
        id="day"
        title="A day, its chart and its rows"
        description="Play it: what is to come is faint, and what happened is lit as it happens. Or point at a row: its moment is read in the chart. Read the chart: what happened then is lit under it, for as long as it lasted."
        names={['Playback', 'ChartGroup', 'TableRow', 'LiveListItem', 'DataTable']}
        className="block"
      >
        <DayScene />
      </Demo>

      <Demo
        id="along"
        title="All of it, moved along by hand"
        description="Hold the window by its middle and move it: both charts follow your hand. By an edge it widens; press beside it, and it goes there. The arrows move an edge, and with Shift the whole of it."
        names={['LineChart', 'ChartGroup']}
        className="block"
      >
        <AlongScene />
      </Demo>

      <Demo
        id="large"
        title="A panel opened large"
        description="Move the window of the strip, then press the button in the corner of its panel. It grows from its place, the same panel: the stretch is still chosen, and its charts take the height there is. Escape, or a press beside it, puts it back."
        names={['Panel']}
        className="block"
      >
        <LargeScene />
      </Demo>

      <Demo
        id="keys"
        title="A key shows its button"
        description="Press A, or an arrow: the button gives as it does under a finger, for as long as the key is down. Hold Alt for a moment: each button in sight shows its key. ? lists them, in the buttons’ own words."
        names={['Button', 'IconButton', 'ShortcutsDialog']}
        className="block"
      >
        <ButtonOwnKey />
      </Demo>

      <Panel title="Changing look" description="A theme, an accent or a material chosen changes the whole page in one cross-fade, the components' own transitions held still meanwhile.">
        <LookTrial />
      </Panel>

      <Demo
        id="transitions"
        title="The transitions"
        description="Press one: the dot moves with it. Everything that moves in the package takes one of these; what a component does of its own (a box drawing its mark) may keep its own."
        names={['motionTransitions']}
        className="flex flex-col items-stretch gap-3"
      >
        {(Object.keys(motionTransitions) as (keyof typeof motionTransitions)[]).map((name) => (
          <Mover key={name} name={name} />
        ))}
      </Demo>

      <Panel title="In CSS" description="The same curves, for the stylesheets: a utility each, a test holding them to framer-motion's.">
        <div className="flex flex-col gap-3">
          {CURVES.map((curve) => (
            <CssMover key={curve.name} {...curve} />
          ))}
        </div>
        <div className="mt-5">
          <CodeBlock language="tsx" code={`<div className="transition-colors">       {/* easeFast's curve, 150 ms: every transition-* class */}
<div className="transition-opacity duration-300 ease-soft">
<div className="motion-safe:transition-[width] motion-safe:ease-soft">  {/* not where motion is reduced */}`} />
        </div>
      </Panel>

      <Panel title="Rules">
        <ul className="grid gap-4 sm:grid-cols-2">
          <Rule title="Reduced when asked">
            Where the system asks, or IoitiProvider's reducedMotion says so, movement goes and fades stay:
            framer-motion's (MotionConfig) and the stylesheets' (motion-safe:, motion-reduce:), the loops of
            spinners stopped, a page or a row arriving where it is, the beat of what is live gone, a figure simply
            another. What says what happened stays: the mark of a row, an outline, a word.
          </Rule>
          <Rule title="Motion says what changed">
            What stays goes to its new place: a chart's points, a tab's ground, a row's name into its page's title. What
            opens comes from where it is: a dialog from its button, a toast from its edge, a page from its place in the
            menu. Nothing moves for decoration.
          </Rule>
          <Rule title="Once, never for ever">
            What changes by itself says so once, then is still: a row's mark fades, a dot beats at an answer. What
            pulses all day says nothing, least of all that the server has stopped.
          </Rule>
          <Rule title="Never in the way">
            A click is answered at once; an animation never delays what was asked, the shell stays in use while a page
            arrives, and a list never waits for its entrance to be read.
          </Rule>
          <Rule title="Pressed, it gives a little">
            A button or an icon button shrinks to 97 % while pressed, where motion is allowed; a row, an option or a tab
            lights up, one ground going from row to row, and never moves. Everything that acts shows the pointer. No
            spring, curve or bounce written by hand: the tokens, and nothing that overshoots.
          </Rule>
          <Rule title="Quicker to leave">
            What leaves takes 150 ms (a sticker peeled off, 200), what arrives up to about 300: the eye is on what comes,
            not on what goes.
          </Rule>
          <Rule title="The look changes as one">
            A theme, an accent or a material is one cross-fade of the whole page, never colours arriving one after the
            other.
          </Rule>
          <Rule title="Tests wait for exits">
            An element leaving animates out: a test waits for it to be gone (waitFor), as a reader does. jsdom has no
            view transitions: pages and looks change there at once.
          </Rule>
        </ul>
      </Panel>
    </>
  )
}
