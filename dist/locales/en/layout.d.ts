import type { MessageKit } from '../../lib/messages.js';
/** Layout: ResizablePanels, ScrollProgressNav, DependencyTrace, InteractiveTimeline, PeekCard, Avatar. */
export declare const layout: {
    /** "Panel": the name of a panel that scrolls, where it is given no `label`. */
    panel: string;
    /** "Resize": the name of a handle, where neither it nor the panel before it has one. */
    resize: string;
    /** "Resize the editor": the name of a handle, the panel before it named (its `label`, "the editor"). */
    resizePanel: (panel: string) => string;
    /** "Table of contents": the nav's name, where the application gives none (`label`). */
    contents: string;
    /** "Toggle section menu": the button that opens the list of parts on a phone. */
    sectionMenu: string;
    /** "Back to the top": the name and the hint of the button that scrolls back up. */
    backToTop: string;
    /** "Dependency Relationship Graph": the graph's name, where the application gives none (`label`). */
    dependencyGraph: string;
    /** "Billing: Down": a node's name, its health given in words (`statusLabel`). */
    nodeStatus: ({ name, status }: {
        name: string;
        status: string;
    }) => string;
    /** ": Down": the health of the node traced, after its name in the status bar. */
    traceStatus: (status: string) => string;
    /** "calls Cache, Queue": what the node traced calls, in the status bar. */
    traceCalls: (names: readonly string[], _kit: MessageKit) => string;
    /** "called by Gateway, Web": what calls it. */
    traceCalledBy: (names: readonly string[], _kit: MessageKit) => string;
    /** "Hover or focus a node to trace what it calls and what calls it": the status bar while no node is traced. */
    traceHint: string;
    /** "8 connections": how many links the graph draws. */
    connections: (count: number, { plural }: MessageKit) => string;
    /** "Links": the name of the list of its links, which a screen reader reads. */
    topologyLinks: string;
    /** "Paris to Lyon": a link, by the names of its two ends. */
    topologyLink: ({ from, to }: {
        from: string;
        to: string;
    }) => string;
    /** "Deploy: Done": the name and the hint of an item's node, its title and its state (`statusLabel`, or the next words). */
    timelineItem: ({ title, status }: {
        title: string;
        status: string;
    }) => string;
    /** "completed": an item's state, where it is given no `statusLabel`. */
    timelineCompleted: string;
    /** "in-progress": an item's state under way. */
    timelineInProgress: string;
    /** "pending": an item's state to come. */
    timelinePending: string;
    /** "failed": an item's state that went wrong. */
    timelineFailed: string;
    /** "warning": an item's state that went on, but not as it should. */
    timelineWarning: string;
    /** "Copy the commit hash": the hint of the button that copies an item's commit. */
    copyCommit: string;
    /** "Copy the commit hash 4f2a9c1": that button's name, the hash shown given. */
    copyCommitNamed: (hash: string) => string;
    /** "Copied": its hint once it is copied. */
    commitCopied: string;
    /** "Open": the card's own link, where it is given no words (`hrefLabel`). */
    open: string;
    /** "People": the group's name, where the application gives none (`label`). */
    people: string;
    /** "Ana Ortiz, Bo Chen": the people "+2" stands for, in its hint. */
    peopleList: (names: readonly string[], _kit: MessageKit) => string;
    /** "2 more: Ana Ortiz, Bo Chen": what "+2" is called. */
    morePeople: (names: readonly string[], { number }: MessageKit) => string;
    /** "Latest": the button that leads back to the end of what is being written (FollowEnd). */
    latest: string;
    /** "Move Orders": the grip of an item, by its name. */
    moveItem: (name: string) => string;
    /** "Arrows move it, Home and End take it to the ends": how, for a screen reader, after the grip's name. */
    moveItemHow: string;
    /** "Orders, 2 of 4": said once an item was moved. */
    itemMoved: ({ name, place, count }: {
        name: string;
        place: number;
        count: number;
    }, { number }: MessageKit) => string;
    /** "Enlarge": the button that opens a panel large, over the page. */
    enlarge: string;
    /** "Reduce": the same, once it is. */
    reduce: string;
    /** "Reduce (Esc)": its hint then, with the key that does as much. */
    reduceHint: (key: string) => string;
    /** "Enlarged. Escape puts it back in its place": said once it is, the key as it is said. */
    enlarged: (key: string) => string;
    /** "Back in its place": said once it is put back. */
    reduced: string;
    /** "Note": the title of a callout of a document (`> [!NOTE]`). */
    calloutNote: string;
    /** "Tip": the title of a callout of a document (`> [!TIP]`). */
    calloutTip: string;
    /** "Important": the title of a callout of a document (`> [!IMPORTANT]`). */
    calloutImportant: string;
    /** "Warning": the title of a callout of a document (`> [!WARNING]`). */
    calloutWarning: string;
    /** "Caution": the title of a callout of a document (`> [!CAUTION]`). */
    calloutCaution: string;
    /** "Picture": a picture of a document made large, where the document has no words for it. */
    picture: string;
};
