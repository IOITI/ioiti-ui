// Pages as an application wrote them by hand, for the doctor's tests: the shapes met in a real one, its names changed.
// Tests only (tsconfig.codemod.json leaves this file out with them).

/** A table in the compact density's classes, its frame a `div` that only scrolls, its last column without room on its right. */
export const COMPACT = `import { SignedValue } from 'ioiti-ui'

export function Periods({ rows }: { rows: Row[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[44rem] text-left text-xs">
        <thead className="text-muted-foreground">
          <tr>
            <th className="py-2 pr-4 font-medium">Period</th>
            <th className="py-2 pr-4 text-right font-medium">Orders</th>
            <th className="py-2 text-right font-medium">Change</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/40">
          {rows.map(({ label, summary }) => (
            <tr key={label}>
              <td className="py-2.5 pr-4 font-medium">{label}</td>
              <td className="py-2.5 pr-4 text-right tabular-nums">{summary.count}</td>
              <td className="py-2.5 text-right">
                <SignedValue value={summary.change} kind="percent" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
`

/** A table in the dense density's classes: its rows named by a header cell, their line a little stronger than the density's. */
export const DENSE = `export function Horizons({ rows }: { rows: Row[] }) {
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full whitespace-nowrap text-sm" aria-label="By horizon">
        <thead>
          <tr className="text-xs text-muted-foreground">
            <th scope="col" className="p-2 text-left font-medium">
              After
            </th>
            <th scope="col" className="p-2 text-right font-medium">
              Moved
            </th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map((row) => (
            <tr key={row.minutes} className="border-t border-border/50">
              <th scope="row" className="p-2 text-left font-medium capitalize">
                {row.label}
              </th>
              <td className="p-2 text-right whitespace-nowrap">{row.moved}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
`

/** Compact, with what a hand adds: a tighter cell for a button, a class through `cn`, a caption, a cell that may not be there. */
export const BY_HAND = `import { Button, cn } from 'ioiti-ui'

export function Services({ services, withOwner }: Props) {
  return (
    // Positioned: the last column's name, for screen readers alone, stays in the frame that scrolls it.
    <div className="hidden relative overflow-x-auto sm:block">
      <table className="w-full text-left text-xs">
        <caption className="sr-only">Services</caption>
        <thead className="text-muted-foreground">
          <tr>
            <th className="py-2 pr-4 font-medium">Service</th>
            {withOwner && <th className="py-2 pr-4 font-medium">Owner</th>}
            <th className="py-2 pr-4 text-right font-medium">Restarts</th>
            <th className="py-2 font-medium">
              <span className="sr-only">Restart</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/40">
          {services.map((service) => {
            const late = service.restarts > 3
            return (
              <tr key={service.id} className={cn(late && 'font-semibold')}>
                <td className="whitespace-nowrap py-2 pr-4 font-medium">{service.name}</td>
                {withOwner && <td className="py-2.5 pr-4 text-muted-foreground">{service.owner}</td>}
                <td className={cn('py-2.5 pr-4 text-right tabular-nums', late && 'text-warning')}>{service.restarts}</td>
                <td className="py-1.5 text-right">
                  <Button size="xs" onClick={() => restart(service.id)}>
                    Restart
                  </Button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
`

/** Tables a Table does not draw as they are: each for its own reason. */
export const NOT_AS_IT_IS = {
  /** Its rows are another component's. */
  rowsElsewhere: `export const Steps = ({ steps }: Props) => (
  <table className="w-full text-left text-xs">
    <thead className="text-muted-foreground">
      <tr>
        <th className="py-2 pr-4 font-medium">Step</th>
      </tr>
    </thead>
    <tbody className="divide-y divide-border/40">
      {steps.map((step) => (
        <StepRow key={step.id} step={step} />
      ))}
    </tbody>
  </table>
)
`,
  /** A class of a cell is all an expression's. */
  builtClass: `export const Firms = ({ rows }: Props) => (
  <table className="w-full whitespace-nowrap text-sm">
    <tbody className="tabular-nums">
      {rows.map((row) => (
        <tr key={row.id} className="border-t border-border/40">
          <td className={\`p-2 text-right \${row.sign > 0 ? 'text-positive' : ''}\`}>{row.value}</td>
        </tr>
      ))}
    </tbody>
  </table>
)
`,
  /** Its body has not the density's lines between its rows. */
  bodyOfItsOwn: `export const Days = ({ days }: Props) => (
  <table className="w-full text-left text-xs">
    <tbody>
      {days.map((day) => (
        <tr key={day.id} className="border-t border-border/50">
          <td className="py-1.5 pr-4">{day.label}</td>
        </tr>
      ))}
    </tbody>
  </table>
)
`,
  /** It stands in a frame that scrolls down. */
  scrollsDown: `export const Gaps = ({ gaps }: Props) => (
  <div className="max-h-64 overflow-y-auto">
    <table className="w-full text-left text-xs">
      <tbody className="divide-y divide-border/40">
        {gaps.map((gap) => (
          <tr key={gap.id}>
            <td className="py-2.5">{gap.label}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)
`,
  /** Its frame holds a note under it. */
  frameWithMore: `export const Newest = ({ days, total }: Props) => (
  <div className="relative overflow-x-auto">
    <table className="w-full text-left text-xs">
      <tbody className="divide-y divide-border/40">
        {days.map((day) => (
          <tr key={day.id}>
            <td className="py-2.5">{day.label}</td>
          </tr>
        ))}
      </tbody>
    </table>
    <p className="mt-2 text-xs text-muted-foreground">The newest 30 of {total} days</p>
  </div>
)
`,
  /** No density's classes: a table of its own. */
  noDensity: `export const Values = ({ values }: Props) => (
  <table className="mt-2 w-full max-w-xl text-left tabular-nums">
    <tbody>
      {values.map((value) => (
        <tr key={value.id} className="border-b border-border/60 last:border-0">
          <td className="py-1 pr-3">{value.label}</td>
        </tr>
      ))}
    </tbody>
  </table>
)
`,
}

/** A table with no frame of its own: the Table brings one. */
export const NO_FRAME = `export const Queues = ({ queues }: Props) => (
  <section>
    <h2>Queues</h2>
    <table className="w-full text-left text-xs">
      <thead className="text-muted-foreground">
        <tr>
          <th className="py-2 pr-4 font-medium">Queue</th>
          <th className="py-2 text-right font-medium">Waiting</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border/40">
        {queues.map((queue) => (
          <tr key={queue.name}>
            <td className="py-2.5 pr-4">{queue.name}</td>
            <td className="py-2.5 text-right tabular-nums">{queue.waiting}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </section>
)
`

/** Grids of tiles: a KpiGrid's classes for four columns, for three with classes of its own, and two that are not. */
export const GRIDS = `import { KpiTile, Skeleton } from 'ioiti-ui'

export const Figures = ({ loading }: Props) =>
  loading ? (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <Skeleton className="h-28" />
      <Skeleton className="h-28" />
    </div>
  ) : (
    <div className="mt-2 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
      <KpiTile label="Orders" value="12" />
      <KpiTile label="Returns" value="1" />
    </div>
  )

export const Others = () => (
  <>
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <KpiTile label="Orders" value="12" />
    </div>
    <div className="grid grid-cols-2 gap-3 sm:gap-4">
      <p>One</p>
      <p>Two</p>
    </div>
    <div id="figures" className="grid grid-cols-2 gap-3 sm:gap-4">
      <KpiTile label="Orders" value="12" />
    </div>
  </>
)
`

/** A long list of figures in rows tighter than a regular table's: the tight density's, its line and its cells a little its own. */
export const TIGHT = `export function Quality({ days }: { days: Day[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[32rem] text-left text-sm tabular-nums">
        <thead className="text-xs text-muted-foreground">
          <tr>
            <th className="py-1 pr-4 font-medium">Day</th>
            <th className="py-1 text-right font-medium">Bars</th>
          </tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day.id} className="border-t border-border/50">
              <td className="py-1.5 pr-4">{day.label}</td>
              <td className="py-1.5 text-right tabular-nums">{day.bars}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
`

/** A regular table that says where its text starts on its head, not on itself, in a colour and a line of its own. */
export const HEAD_SAYS_LEFT = `export function Compared({ rows }: { rows: Row[] }) {
  return (
    <section>
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-text-secondary">
          <tr>
            <th className="py-2 pr-3 font-medium">Source</th>
            <th className="py-2 font-medium">Signals</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="py-2 pr-3 font-medium">{row.source}</td>
              <td className="py-2">{row.signals}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
`

/** A table with its totals in a foot. */
export const TOTALS = `export function Steps({ steps, total }: Props) {
  return (
    <table className="w-full text-left text-xs">
      <thead className="text-muted-foreground">
        <tr>
          <th className="py-2 pr-4 font-medium">Step</th>
          <th className="py-2 text-right font-medium">Took</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border/40">
        {steps.map((step) => (
          <tr key={step.id}>
            <td className="py-2.5 pr-4">{step.label}</td>
            <td className="py-2.5 text-right tabular-nums">{step.took}</td>
          </tr>
        ))}
      </tbody>
      <tfoot className="border-t border-border font-medium">
        <tr>
          <td className="py-2.5 pr-4">All</td>
          <td className="py-2.5 text-right tabular-nums">{total}</td>
        </tr>
      </tfoot>
    </table>
  )
}
`

// A log page's controls and a status page's panels, laid out by hand: two bars of controls in a FilterBar's classes
// (one named as a group), a cluster at another gap, a bar pushed apart and a row of words (none of them one), parts
// side by side in Columns' classes (inside a panel's gap, from a wider screen) and in a ratio of their own; pages
// standing themselves in the shell's column, and a part that is no page.
export const LAYOUT = `import { Button, Select } from 'ioiti-ui'

export function LogsPage({ services }: Props) {
  return (
    <>
      <div className="flex flex-wrap items-end gap-3">
        <Select aria-label="Service" options={services} />
        <div className="min-w-[14rem] flex-1">
          <input aria-label="Search the log" />
        </div>
        <Button variant="outline">Pause updates</Button>
      </div>
      <div role="group" aria-label="Narrow the list" className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs">
          <span>State</span>
          <select />
        </label>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Button size="sm">Week</Button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button size="sm">Open</Button>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm">Export</Button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span>Up since Monday</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section>Queues</section>
        <section>Watchlist</section>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <section>Ask</section>
        <section>New task</section>
      </div>
      <div className="mt-4 grid gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section>Chart</section>
      </div>
    </>
  )
}

export function StatusPage() {
  return (
    <div className="flex flex-col gap-6">
      <p>Services</p>
    </div>
  )
}

export const MemoryPage = () => (
  <div className="space-y-6">
    <p>Entries</p>
  </div>
)

export function Facts() {
  return (
    <div className="space-y-6">
      <p>Not a page</p>
    </div>
  )
}
`
