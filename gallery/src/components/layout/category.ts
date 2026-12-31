import { LayoutTemplate } from 'lucide-react'

import type { CategoryInfo } from '../../catalogue/types'

const layout: CategoryInfo = {
  slug: 'layout',
  label: 'Page layout',
  icon: LayoutTemplate,
  summary: 'What a page is made of: its header, the controls above its content, the panels its sections sit in, their parts and their columns, what folds open, what is resized, and the bar of what is not saved yet.',
  families: [
    {
      slug: 'page-header',
      name: 'PageHeader',
      names: ['PageHeader'],
      keywords: ['title', 'heading', 'h1', 'actions', 'page title'],
      examples: [
        { id: 'actions', title: 'Title, description, actions', description: 'The page’s first block: its title, what it holds in a sentence, its actions on the right (a link drawn as a button to create, a button to act). One a page: it names the tab.' },
        { id: 'deeper', title: 'A page deeper than the menu', description: 'parents gives the trail the pages between the menu and this one. Under a record’s header, name says which of its tabs is shown, the heading keeping the record.' },
        { id: 'long-title', title: 'A long title, a narrow column', description: 'Its title and description wrap; its actions go under them once the room is short, as on a phone.' },
      ],
    },
    {
      slug: 'panel',
      name: 'Panel',
      names: ['Panel', 'PanelInset'],
      keywords: ['card', 'section', 'box', 'container', 'surface', 'enlarge', 'fullscreen', 'maximize', 'expand'],
      examples: [
        { id: 'parts', title: 'Title, description, action', description: 'Every section of a page sits in one: a hairline border, the surface at half its strength, soft corners. Its title is well above the text it heads; its action, on the right, a small outline button or a quiet link.' },
        { id: 'with-a-bar', title: 'With a bar', description: 'bar: the mark a Section has in a sheet, in ink or in the accent’s colour. Optional: the panel’s frame sets it apart already. For the panel a page is about, or for every panel of it.' },
        { id: 'set-apart', title: 'A box set apart', description: 'PanelInset: a figure’s detail, a note, a shade off the panel (a faint tint of it under glass), never a second card.' },
        { id: 'dense', title: 'Compact, holding a table', description: 'density="compact" brings the body close under the title: for a list or a table whose first row is the content.' },
        { id: 'expandable', title: 'Opened large', description: 'expandable: a button at the end of its header opens it over the page, from its place, and Escape puts it back. The same panel: the stretch chosen is still chosen, and the chart is as tall as the window lets it be.' },
      ],
    },
    {
      slug: 'section',
      name: 'Section',
      names: ['Section'],
      keywords: ['heading', 'title', 'part', 'subsection', 'h3', 'divider', 'icon'],
      examples: [
        { id: 'in-a-sheet', title: 'In a sheet', description: 'Each part of a record under its title, well above the text, a bar beside it and a line between two: an h3 under the sheet’s title, a part of a part an h4, a step smaller, without a bar.' },
        { id: 'in-a-panel', title: 'In a panel', description: 'Its parts a step smaller than the panel’s title, never larger than what holds them, without a bar; an action at the end of a title’s line. Then with icons, in smaller tiles.' },
        { id: 'with-icons', title: 'With icons', description: 'icon: a tile in the bar’s place, in the accent’s tint with one. Optional: every part of a sheet has one, or none.' },
      ],
    },
    {
      slug: 'annotated-section',
      name: 'AnnotatedSection',
      names: ['AnnotatedSection'],
      keywords: ['settings', 'two columns', 'side by side', 'form', 'description', 'title', 'group'],
      examples: [
        { id: 'settings', title: 'Settings in a panel', description: 'Each group of settings beside its title and what it does, a line between two. Without the room for both, as on a phone, its title stands over it.' },
        { id: 'in-a-sheet', title: 'In a wide sheet', description: 'The parts of a record, their titles in a column: an h3 under the sheet’s title, its action under its description.' },
      ],
    },
    {
      slug: 'filter-bar',
      name: 'FilterBar',
      names: ['FilterBar'],
      keywords: ['toolbar', 'filters', 'controls', 'row', 'tabs', 'export'],
      examples: [
        { id: 'above-a-list', title: 'Above a list', description: 'The tabs at its start; at its end (end), the range of days and the export, which go under on a phone. Under the PageHeader, above what they govern.' },
        { id: 'fields', title: 'Fields with their labels', description: 'align="end": the fields\u2019 bottoms in a line, their labels above. label names them as a group for a screen reader.' },
      ],
    },
    {
      slug: 'columns',
      name: 'Columns',
      names: ['Columns'],
      keywords: ['grid', 'side by side', 'two columns', 'split', 'sidebar'],
      examples: [
        { id: 'halves', title: 'Two halves', description: 'Two panels side by side from 1024 px (from), one under the other below it, at the page\u2019s gap.' },
        { id: 'main-and-side', title: 'A main column and its side', description: 'layout="main-side": what the page is about, and a side of 18rem beside it from 1280 px. thirds for three; density="compact" inside a panel.' },
        { id: 'by-the-room', title: 'By the room they have', description: 'by="room": side by side while the page has 672 px, whatever the window’s width. Beside a sheet that pushes it aside, or a panel dragged narrower, they go one under the other.' },
      ],
    },
    {
      slug: 'resizable-panels',
      name: 'ResizablePanels',
      names: ['ResizablePanels', 'ResizablePanel', 'ResizableHandle'],
      keywords: ['split', 'splitter', 'pane', 'drag', 'resize'],
      examples: [
        { id: 'side-by-side', title: 'Side by side', description: 'Each panel sized by the handle between them: dragged, or with the arrow keys once it has the focus (Shift for more, Home and End, Enter folds the preview away, a double click back). Under 640 px, one under the other.' },
        { id: 'one-over-the-other', title: 'One over the other', description: 'direction="vertical": a query over its results. onSizesChange tells the shares once a handle has moved them, to keep them.' },
      ],
    },
    {
      slug: 'fold',
      name: 'Fold',
      names: ['Fold', 'Views'],
      keywords: ['collapse', 'expand', 'unfold', 'show', 'hide', 'aria-expanded', 'steps', 'wizard', 'swap', 'edit in place'],
      examples: [
        { id: 'under-a-button', title: 'Opened by a button elsewhere', description: 'What a button beside it opens: it unfolds, what is below making room, where a bare condition jumps. The button says whether it is open (aria-expanded).' },
        { id: 'by-a-setting', title: 'Asked for by a setting', description: 'A field that only one answer asks for unfolds under it. Its space goes inside the fold, and is gone with it.' },
        { id: 'views-steps', title: 'Views: the steps of an order', description: 'order gives the side each comes from: the next from the right, the one before from the left. The new one is in use at once.' },
        { id: 'views-read-and-edit', title: 'Views: read, then edited', description: 'Two views without an order: one fades in the place of the other, the box gliding to its height.' },
      ],
    },
    {
      slug: 'disclosure',
      name: 'Disclosure',
      names: ['Disclosure'],
      keywords: ['details', 'summary', 'collapse', 'expand', 'more'],
      examples: [
        { id: 'plain', title: 'In the flow of a page', description: 'More, shown on demand: what a setting does, the details of a request. The browser’s own: find in the page opens it on what it finds.' },
        { id: 'boxed', title: 'Boxed', description: 'variant="boxed", in a border of its own: the figures of a chart as a table, under it. Its height follows what it holds.' },
        { id: 'controlled', title: 'Opened from outside', description: 'open and onOpenChange: a link elsewhere on the page opens it, and its state is the page’s to keep.' },
      ],
    },
    {
      slug: 'accordion',
      name: 'Accordion',
      names: ['Accordion'],
      formerly: ['SmoothAccordion'],
      keywords: ['faq', 'questions', 'collapse'],
      examples: [
        { id: 'one-at-a-time', title: 'One at a time', description: 'Questions and their answers: opening one closes the other. A subtitle says more of a question.' },
        { id: 'several', title: 'Several open', description: 'allowMultiple: each opens and closes on its own, for answers compared side by side; defaultValue opens a few at first.' },
      ],
    },
    {
      slug: 'markdown',
      name: 'Markdown',
      names: ['Markdown', 'InlineMarkdown'],
      keywords: ['document', 'documentation', 'docs', 'readme', 'text', 'prose', 'article', 'callout', 'release notes'],
      examples: [
        { id: 'page', title: 'A page of documentation', description: 'A file’s text in the design’s components: its steps with what they hold, a table, a callout, links to other pages through the router. With anchors, each heading is a place a link leads to; markdownHeadings lists them for the contents beside it.' },
        { id: 'callouts', title: 'Callouts', description: 'GitHub’s five (> [!WARNING]), each in its tone and named by its kind.' },
        { id: 'in-a-panel', title: 'In a panel', description: 'density="compact", the size of the text around it: a description, a release’s notes. Its headings are a level under the panel’s title.' },
        { id: 'picture', title: 'A picture', description: 'What serves it is the application’s to say (resolvePicture), one for each theme, its room kept. A press opens it large, at its own size at least: on a phone, what is written in it is read.' },
        { id: 'one-line', title: 'A line of it', description: 'InlineMarkdown, in a sentence, a description or a cell: its code, its strong words and its links, with no block around them.' },
      ],
    },
    {
      slug: 'save-bar',
      name: 'SaveBar',
      names: ['SaveBar'],
      keywords: ['unsaved', 'save', 'discard', 'dirty', 'bottom bar'],
      examples: [
        { id: 'unsaved', title: 'Unsaved changes', description: 'At the bottom of the page while there is something to save: what, Discard and Save, and why it cannot be saved yet (empty the limit). It stays in sight as the page scrolls; the toasts rise above it. Saved, it says so for a second, then leaves.' },
        { id: 'failed', title: 'A save that failed', description: 'What the server answered stays in the bar, said at once to a screen reader, until the next try: here the first save fails.' },
        { id: 'states', title: 'Its states', description: 'Saving (its buttons wait), not valid yet (Save disabled, the reason in error), with another action before Discard, and words of the page’s own.' },
      ],
    },
  ],
}

export default layout
