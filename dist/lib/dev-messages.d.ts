export declare const DEV_MESSAGES: {
    readonly 'dialog-unnamed': "a dialog has neither a title nor an aria-label or aria-labelledby: a screen reader says \"dialog\" and nothing else. Give it a title, or name it.";
    readonly 'chart-series-beyond-four': "more series on one chart than the four the design compares: the fifth and those after it are grey unless given a colour.";
    readonly 'panel-held-in': "a Panel made large does not reach the edges of the window: something around it holds it in (a transform, a filter, a contain, or a dialog it is drawn in). Take that off, or leave expandable out.";
    readonly 'candlestick-dropped-bars': "a CandlestickChart was given bars it cannot draw (a moment that is none, a price that is no number, a high under a low): they are left out.";
    readonly 'line-chart-stacked-dashed': "a stacked LineChart has a series drawn dashed: a band of a stack has no dashes, and it is drawn as the others are. Leave dashed out, or draw that series in a chart of its own.";
    readonly 'locale-unknown': "IoitiProvider's locale is no language tag Intl knows (BCP 47: en-GB, fr-FR): the interface speaks and writes en-GB.";
    readonly 'locale-not-the-page': "IoitiProvider's locale is not the language of the page (<html lang>): a screen reader reads its words with the rules of the language lang names. Give lang the locale.";
    readonly 'undo-toast-untitled': "an UndoToast has no title: it says \"Done\" (toast.undoTitle in the catalogue), which tells nothing of what was done. Give it a title: \"2 files removed\".";
    readonly 'data-table-server': "a data table whose pages the server gives (paging=\"server\") has no total, or no onStateChange: it cannot count its pages, nor ask for another. Give it the total the search and the filters leave, and fetch by its state.";
    readonly 'live-rows-ids': "a live list has rows it knows by their place alone, and marks the last one when another comes first. Give each its id: a key, or getRowId for a DataTable.";
    readonly 'freshness-untold': "a Freshness (or useFreshness, or a QueryState with every) cannot tell when its answers come: it says nothing. Give it every with a query that says its dataUpdatedAt (TanStack Query does) or with at, or connected for a stream.";
    readonly 'action-without-toasts': "an action (useAction) says its outcome in a toast, and no ToastProvider is around it: nothing is said. Put RouterRoot (or a ToastProvider) around the pages, or give the action failure=\"inline\" and draw its error.";
    readonly 'shortcut-alone': "a button has a key of its own (shortcut) and no IoitiProvider around it: nothing hears the key. Put IoitiProvider around the application, or around what a test draws.";
    readonly 'playback-alone': "a Playback stands outside a ChartGroup: no chart follows it, and no row is lit. Put it in the ChartGroup of what it plays.";
    readonly deprecated: "a name or a value the package deprecated is given: it works until 1.0, which removes it. Give what replaces it (CHANGELOG.md, Deprecated).";
};
export type DevMessageId = keyof typeof DEV_MESSAGES;
