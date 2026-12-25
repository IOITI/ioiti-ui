import { Hourglass } from 'lucide-react'

import type { CategoryInfo } from '../../catalogue/types'

const states: CategoryInfo = {
  slug: 'states',
  label: 'Loading and empty',
  icon: Hourglass,
  summary: 'Every page waits, comes back empty, fails or names what is not there: the design says each the same way everywhere.',
  choose: {
    heading: 'Which one?',
    rows: [
      { family: 'loader', when: 'A wait without a known end: a press, a short request.' },
      { family: 'skeleton', when: 'Content on its way, drawn as high as it will be.' },
      { family: 'progress-bar', when: 'Work whose progress is known, said in words beside the bar. How much of a limit is used is a [Meter](/components/figures/meter).' },
      { family: 'work-state', when: 'Work that leaves something, a run and its report: its progress, then its result in its place.' },
      { family: 'query-state', when: 'Data a page fetches, given its query: its loading, its failure, a failed refresh, an earlier answer dimmed, and nothing in it.' },
      { family: 'freshness', when: 'Whether the server still answers: a beat at each answer, then the figures’ age.' },
      { family: 'empty-state', when: 'A page, a panel or a table with nothing to show yet, and the way to something.' },
      { family: 'empty-text', when: 'Nothing to show, in one quiet line; what went wrong with an action, under its button (`ErrorText`).' },
      { family: 'error-state', when: 'A page, or a part of one, that failed: what went wrong, and the way on.' },
      { family: 'not-found-state', when: 'A record that does not exist: its API answered 404.' },
    ],
  },
  families: [
    {
      slug: 'loader',
      name: 'Loader',
      names: ['Loader'],
      keywords: ['spinner', 'loading', 'wait', 'busy'],
      examples: [
        { id: 'variants', title: 'Variants', description: 'A wait without a known end, named for screen readers: an arc, dots, a line or rings.' },
        { id: 'sizes', title: 'Sizes', description: 'In pixels: 16 on a line of text, 24 in a card, 32 (the default) on its own.' },
        { id: 'colours', title: 'Colours, and still', description: 'A token for another colour, which has its value in both themes; reduceMotion makes it only fade.' },
        { id: 'in-context', title: 'Beside what it waits for', description: 'Small, before the words that say what is awaited. A block that loads is a skeleton, not a loader over it.' },
      ],
    },
    {
      slug: 'skeleton',
      name: 'Skeleton',
      names: ['Skeleton', 'SkeletonText', 'SkeletonAvatar', 'SkeletonReveal'],
      keywords: ['placeholder', 'loading', 'shimmer'],
      examples: [
        { id: 'shapes', title: 'Its shapes', description: 'A block sized by its class, lines of text, a round avatar: the shape of what is coming, as high as it will be.' },
        { id: 'loaded', title: 'Revealing what loaded', description: 'SkeletonReveal swaps the skeleton for the content, which fades in: nothing jumps when it arrives.' },
        { id: 'list', title: 'A list as it loads', description: 'As many rows as will come, each as high as a row.' },
      ],
    },
    {
      slug: 'progress-bar',
      name: 'ProgressBar',
      names: ['ProgressBar'],
      keywords: ['progress', 'upload', 'import', 'percentage'],
      examples: [
        { id: 'values', title: 'Its value in words', description: 'How far a piece of work has come, in words beside the bar and for a screen reader; the percentage when no words are given. A long label wraps.' },
        { id: 'tones', title: 'Tones and sizes', description: 'Neutral while it runs, success once done, warning and danger when it goes wrong; sm in a card or a row.' },
        { id: 'indeterminate', title: 'Of unknown length', description: 'Without a value, the fill breathes: work under way whose end is not known.' },
        { id: 'running', title: 'Work under way', description: 'The value as the work gives it, then its outcome in its tone. A ratio against a limit is a Meter.' },
      ],
    },
    {
      slug: 'work-state',
      name: 'WorkState',
      names: ['WorkState'],
      keywords: ['job', 'run', 'progress', 'result', 'report', 'import', 'finished', 'done'],
      examples: [
        { id: 'report', title: 'A report that is made', description: 'work while it runs, its children once it is over. As it ends well the bar fills and a check is drawn, then the box opens to the result, whose blocks come one after the other. Stopped, what it leaves takes its place in a fade. Make it again to see it.' },
        { id: 'failed', title: 'What fails', description: 'done stays false: no bar is filled, and what went wrong takes the work’s place with a way on.' },
      ],
    },
    {
      slug: 'query-state',
      name: 'QueryState',
      names: ['QueryState'],
      keywords: ['loading', 'error', 'fetch', 'query', 'refresh'],
      examples: [
        { id: 'states', title: 'A query, in each of its states', description: 'query: loading shows the shape of what comes, as high as it will be; a failure says what went wrong, with Try again where the query can ask again; a failed refresh keeps what is on screen and says so above it; an earlier answer is dimmed, and said busy, while the next comes. Its data is handed to children given as a function.' },
        { id: 'empty', title: 'Loaded, with nothing', description: 'empty: what is shown when the data holds nothing, an EmptyState where the rows would be (isEmpty where the data is not a list).' },
        { id: 'several', title: 'Several queries as one', description: 'queries: waiting until each has its data, failed when any failed; their data handed on as a tuple, in their order, each with its own type.' },
        { id: 'asked-again', title: 'A query asked again and again', description: 'every, its refetchInterval (2 seconds here): once two answers are missing, the figures in it are muted and said stale by themselves, and a Freshness in it says how old they are. Stop the server to see it.' },
      ],
    },
    {
      slug: 'freshness',
      name: 'Freshness',
      names: ['Freshness'],
      keywords: ['live', 'stale', 'poll', 'refetch', 'interval', 'stream', 'connected', 'offline', 'heartbeat'],
      examples: [
        { id: 'states', title: 'What it says', description: 'Live, then how old the figures are once two answers are missing, then cut off after six, a failure or a stream closed. Nothing is claimed before the first answer.' },
        { id: 'polled', title: 'A page that polls', description: 'query and every, its refetchInterval (2 seconds here). Its dot beats once for each answer. Stop the server: after 4 seconds the figures are muted and their age said, after 12 they are cut off, which a screen reader hears.' },
        { id: 'stream', title: 'A stream', description: 'connected and at, the moment its last event came; every where it has a pace, here a price a second. It is cut off as it closes. useFreshness gives the same to a figure of the page’s own.' },
      ],
    },
    {
      slug: 'empty-state',
      name: 'EmptyState',
      names: ['EmptyState'],
      keywords: ['empty', 'no data', 'zero', 'blank', 'first use'],
      examples: [
        { id: 'page', title: 'Nothing yet', description: 'What there is not under a heading, why, and what to do about it: a link to create, a button for another way.' },
        { id: 'compact', title: 'Compact, in a panel', description: 'Smaller and closer inside a panel, its heading one level under the panel’s; nothing matched, with the way back to something.' },
        { id: 'in-a-table', title: 'Across a table’s columns', description: 'In one cell spanning the columns: the table keeps its head, which says what would be there.' },
      ],
    },
    {
      slug: 'empty-text',
      name: 'EmptyText',
      names: ['EmptyText', 'ErrorText'],
      keywords: ['empty', 'error message', 'no results'],
      examples: [
        { id: 'in-a-list', title: 'A list with nothing', description: 'One quiet line, which says what would be there and when it comes.' },
        { id: 'in-a-table', title: 'In a table', description: 'Across the columns of a table that has no row: for a heading and a way to something, an EmptyState.' },
        { id: 'error-text', title: 'What went wrong', description: 'ErrorText, under the button whose action failed: read out at once, in the negative colour.' },
      ],
    },
    {
      slug: 'error-state',
      name: 'ErrorState',
      names: ['ErrorState', 'ErrorBoundary'],
      keywords: ['error', 'failed', 'crash', 'exception', 'boundary', 'retry', 'try again', 'reload', 'offline'],
      examples: [
        { id: 'page', title: 'A page that failed', description: 'What AppShell shows in place of a page that throws as it draws: what went wrong, Try again and the way home; in development, the error under Details. Its heading takes the focus on a page of its own; drawn in a part of a page, as here, focusOnMount={false} leaves it.' },
        { id: 'part', title: 'A part of a page that failed', description: 'An ErrorBoundary around the part that may throw (a chart of another service’s figures): it says what went wrong in its place, the rest of the page stays. Its Try again draws the part again, which works once its data is whole.' },
        { id: 'reload', title: 'A part whose code is gone', description: 'A part whose code failed to load, a new version published since the page was opened: Reload gets it, in place of Try again, which would load the same.' },
      ],
    },
    {
      slug: 'not-found-state',
      name: 'NotFoundState',
      names: ['NotFoundState', 'NotFoundPage', 'NotFound'],
      keywords: ['404', 'not found', 'missing', 'catch-all'],
      examples: [
        { id: 'record', title: 'A record that is not there', description: 'A page whose record does not exist (its API answered 404): what is missing, pages it may have been, the way home and back. Its heading takes the focus on a page of its own; drawn in a part of a page, as here, focusOnMount={false} leaves it.' },
        { id: 'catch-all', title: 'An address that is no page', description: 'NotFoundPage, the router’s catch-all: an address under an entry of the menu suggests that entry.' },
        { id: 'outside-the-shell', title: 'Outside the shell', description: 'NotFound, the page under both, for a 404 with no shell around it: its own actions, a line at its foot.' },
      ],
    },
  ],
}

export default states
