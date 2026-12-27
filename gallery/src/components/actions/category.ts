import { MousePointerClick } from 'lucide-react'

import type { CategoryInfo } from '../../catalogue/types'

const actions: CategoryInfo = {
  slug: 'actions',
  label: 'Actions',
  icon: MousePointerClick,
  summary: 'What does something is a button; what leads somewhere is a link, even when it looks like a button.',
  choose: {
    heading: 'Which button?',
    rows: [
      { family: 'button', when: 'It does something on the page: primary for the one thing a page or a dialog is for, outline or ghost for the others, danger for what removes.' },
      { family: 'button-link', when: 'It leads to another page, drawn as a button: a link all the same, opened in another tab with ⌘ or Ctrl.' },
      { family: 'icon-button', when: 'An icon says it where words have no room: the top bar, a row of a table. Named in words for screen readers.' },
      { family: 'split-button', when: 'One action asked most, and its variants behind a chevron. Actions of their own on a thing are a [DropdownMenu](/components/overlays/dropdown-menu).' },
      { family: 'copy-button', when: 'A value to copy, saying it did.' },
      { family: 'export-button', when: 'The rows a page shows, saved as a CSV file.' },
      { family: 'confirm-action', when: 'What matters, or cannot be undone: a dialog that says what will happen, then a slide (a plain button, to pause).' },
      { family: 'drag-to-confirm', when: 'The slide alone, outside a dialog.' },
    ],
  },
  families: [
    {
      slug: 'button',
      name: 'Button',
      names: ['Button'],
      keywords: ['primary', 'submit', 'loading', 'pending', 'danger', 'destructive', 'shortcut', 'hotkey'],
      examples: [
        { id: 'variants', title: 'Variants', description: 'Primary for the one action a page or a dialog is for; outline and ghost for the others; danger for what removes; success for what completes.' },
        { id: 'sizes', title: 'Sizes', description: 'xs on a line of text or a row of a table, sm beside a section’s heading, md on its own, lg alone on a page. Its icon is as tall as its words, at every size.' },
        { id: 'icons', title: 'With an icon', description: 'An icon before the words says what kind of action it is; after them, where it leads or that it opens more. Icon alone: size="icon" with an aria-label, or an IconButton.' },
        { id: 'states', title: 'Busy and disabled', description: 'Busy, it says what it does and cannot be pressed twice; disabled, it says why in a Hint beside it rather than in a title.' },
        { id: 'done', title: 'Done', description: 'done, a mutation’s isSuccess: as its action ends, a check is drawn beside “Saved” for a moment, though nothing is left to press it for. Its width is the same throughout, so nothing beside it moves.' },
        { id: 'own-key', title: 'A key of its own', description: 'shortcut, for what is done again and again on a page: the key presses the button, seen pressed, once however long it is held. ? lists it in the button’s own words, and Alt held shows each key beside its button.' },
        { id: 'long-words', title: 'Words longer than its room', description: 'Held narrower than its words, they end in an ellipsis and its icons stay whole; fullWidth fills a narrow column (a phone’s form).' },
      ],
    },
    {
      slug: 'button-link',
      name: 'ButtonLink',
      names: ['ButtonLink'],
      keywords: ['link', 'navigate', 'router'],
      examples: [
        { id: 'variants', title: 'A link drawn as a button', description: 'It goes through the router, and opens in another tab with ⌘ or Ctrl: every variant and size of Button.' },
        { id: 'nowhere', title: 'Nowhere to go', description: 'Given no address (href={null}), it is a button that cannot be pressed: a “Next day” on the last day.' },
      ],
    },
    {
      slug: 'icon-button',
      name: 'IconButton',
      names: ['IconButton'],
      keywords: ['toolbar', 'top bar', 'icon'],
      examples: [
        { id: 'toolbar', title: 'A toolbar', description: 'An icon alone, named in words for screen readers, quiet until hovered: the top bar’s. Its Hint says more than its name where it needs to.' },
        { id: 'disabled', title: 'Disabled', description: 'A disabled one still says what it would do, on hover and on keyboard focus.' },
      ],
    },
    {
      slug: 'split-button',
      name: 'SplitButton',
      names: ['SplitButton'],
      keywords: ['menu', 'more actions', 'dropdown'],
      examples: [
        { id: 'options', title: 'One action and its variants', description: 'Each option can lead somewhere (a link) or act, say what it does, and be marked as removing.' },
        { id: 'variants', title: 'Variants and sizes', description: 'primary for the page’s main action, secondary beside it; info and danger for a tone. A disabled option stays in the list.' },
      ],
    },
    {
      slug: 'copy-button',
      name: 'CopyButton',
      names: ['CopyButton'],
      keywords: ['clipboard', 'copy'],
      examples: [
        { id: 'sizes', title: 'Its sizes, with or without words', description: 'Copies a value and says it did: a check for two seconds, its hint saying what came of it, and the words for a screen reader. The focus stays on it.' },
        { id: 'in-a-row', title: 'In a row of details', description: 'Beside the value it copies, at the size of the line.' },
      ],
    },
    {
      slug: 'export-button',
      name: 'ExportButton',
      names: ['ExportButton'],
      keywords: ['csv', 'download', 'spreadsheet'],
      single: 'One button, one behaviour: the file it saves is described beside it.',
      examples: [{ id: 'csv', title: 'Rows as a CSV file', description: 'The rows a page shows, saved as a CSV file named with the day; a value that a spreadsheet would read as a formula is neutralised.' }],
    },
    {
      slug: 'confirm-action',
      name: 'ConfirmAction',
      names: ['ConfirmAction'],
      keywords: ['confirm', 'dialog', 'delete', 'are you sure'],
      examples: [
        { id: 'slide', title: 'Slide, for what cannot be undone', description: 'What will happen, in the user’s words, then a gesture: the slide for what cannot be taken back.' },
        { id: 'button', title: 'A button, for the protective direction', description: 'Pausing, stopping, blocking: quick, a plain button.' },
        { id: 'refused', title: 'Refused, or not allowed', description: 'What the server answered stays in the dialog (error); blocked says why the action cannot be taken now.' },
      ],
    },
    {
      slug: 'drag-to-confirm',
      name: 'DragToConfirm',
      names: ['DragToConfirm'],
      keywords: ['slide', 'swipe', 'confirm'],
      examples: [
        { id: 'variants', title: 'Its tones', description: 'Dragged to the end, or Enter once it has the focus. Arrow keys do not confirm.' },
        { id: 'sizes', title: 'Sizes and actions', description: 'Its action type chooses its icon and words; its size follows the room.' },
        { id: 'disabled', title: 'Disabled', description: 'Not yet possible: still readable, not draggable.' },
      ],
    },
  ],
}

export default actions
