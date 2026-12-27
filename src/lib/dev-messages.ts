// What devWarn says to a developer, by its id: kept apart from the code that calls it, so that a production build,
// which never reaches devWarn's words, leaves this table out with them (scripts/check-package.mjs holds it).
export const DEV_MESSAGES = {
  'dialog-unnamed':
    'a dialog has neither a title nor an aria-label or aria-labelledby: a screen reader says "dialog" and nothing else. Give it a title, or name it.',
  'chart-series-beyond-four':
    'more series on one chart than the four the design compares: the fifth and those after it are grey unless given a colour.',
  'panel-held-in':
    'a Panel made large does not reach the edges of the window: something around it holds it in (a transform, a filter, a contain, or a dialog it is drawn in). Take that off, or leave expandable out.',
  'candlestick-dropped-bars':
    'a CandlestickChart was given bars it cannot draw (a moment that is none, a price that is no number, a high under a low): they are left out.',
  'line-chart-stacked-dashed':
    'a stacked LineChart has a series drawn dashed: a band of a stack has no dashes, and it is drawn as the others are. Leave dashed out, or draw that series in a chart of its own.',
  'locale-unknown':
    "IoitiProvider's locale is no language tag Intl knows (BCP 47: en-GB, fr-FR): the interface speaks and writes en-GB.",
  'locale-not-the-page':
    "IoitiProvider's locale is not the language of the page (<html lang>): a screen reader reads its words with the rules of the language lang names. Give lang the locale.",
  'undo-toast-untitled':
    'an UndoToast has no title: it says "Done" (toast.undoTitle in the catalogue), which tells nothing of what was done. Give it a title: "2 files removed".',
  'data-table-server':
    'a data table whose pages the server gives (paging="server") has no total, or no onStateChange: it cannot count its pages, nor ask for another. Give it the total the search and the filters leave, and fetch by its state.',
  'live-rows-ids':
    'a live list has rows it knows by their place alone, and marks the last one when another comes first. Give each its id: a key, or getRowId for a DataTable.',
  'freshness-untold':
    'a Freshness (or useFreshness, or a QueryState with every) cannot tell when its answers come: it says nothing. Give it every with a query that says its dataUpdatedAt (TanStack Query does) or with at, or connected for a stream.',
  'action-without-toasts':
    'an action (useAction) says its outcome in a toast, and no ToastProvider is around it: nothing is said. Put RouterRoot (or a ToastProvider) around the pages, or give the action failure="inline" and draw its error.',
  'shortcut-alone':
    'a button has a key of its own (shortcut) and no IoitiProvider around it: nothing hears the key. Put IoitiProvider around the application, or around what a test draws.',
  'playback-alone':
    'a Playback stands outside a ChartGroup: no chart follows it, and no row is lit. Put it in the ChartGroup of what it plays.',
  deprecated:
    'a name or a value the package deprecated is given: it works until 1.0, which removes it. Give what replaces it (CHANGELOG.md, Deprecated).',
} as const

export type DevMessageId = keyof typeof DEV_MESSAGES
