/** What a page does with each of a stream's events, by its name ("message" for those without one): handed its data, parsed. */
export type EventStreamHandlers<Events extends Record<string, unknown> = Record<string, unknown>> = {
    [Name in keyof Events]?: (data: Events[Name], event: MessageEvent<string>) => void;
};
/** How a stream is heard. */
export interface EventStreamOptions {
    /**
     * Told when the stream is there again after a cut (the browser opens it again by itself): what was sent meanwhile is
     * lost, so read again what the page shows.
     */
    onReconnect?: () => void;
    /** Sends the page's cookies to another origin's stream (EventSource's `withCredentials`). */
    withCredentials?: boolean;
}
/** What a stream says of itself. */
export interface EventStream {
    /** It is open, and its events arrive; false before it opened, while it is cut, and without a stream. */
    connected: boolean;
}
/**
 * Listens to a server's events at `url` (none while it is `null`): each event of a name `handlers` has is handed its
 * data, parsed as JSON (an event whose data is no JSON is not handed on). The handlers may change at each render: the
 * stream is opened again only for another `url`, or other names. It is closed when the component goes; where the
 * browser has no EventSource, nothing is opened.
 */
export declare function useEventStream<Events extends Record<string, unknown> = Record<string, unknown>>(url: string | null, handlers: EventStreamHandlers<Events>, { onReconnect, withCredentials }?: EventStreamOptions): EventStream;
