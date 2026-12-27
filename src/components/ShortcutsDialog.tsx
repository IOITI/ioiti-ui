import { useRef, useSyncExternalStore } from 'react'

import { useControllableState } from '../lib/controllable.js'
import { Kbd } from './Kbd.js'
import { useMessages } from './locale-context.js'
import type { Registered } from './shortcut-registry.js'
import { useShortcut, useShortcutRegistry } from './shortcuts-context.js'
import { Dialog } from './ui/settle-modal.js'

/** The props of `ShortcutsDialog`. */
export interface ShortcutsDialogProps {
  /** Open, held by the page (told of each change by `onOpenChange`). */
  open?: boolean
  /** Open at first, the dialog holding it then; closed by default. */
  defaultOpen?: boolean
  /** Told of every change, whoever holds it: its keys open it and close it, as Escape does. */
  onOpenChange?: (open: boolean) => void
  /** Its title; the provider's language's by default ("Keyboard shortcuts"). */
  title?: string
  /** The key that opens it; `null` for none (a button of the application's opens it). */
  keys?: string | null
}

// Where the words of a line put its keys, drawn as key caps: the sentence is written around this mark, and split at it.
const KEYS_MARK = '\u0000'

/**
 * What it lists: every shortcut described, but the one that opens it; once, when two parts register the same keys for the
 * same thing (a second sidebar's ⌘B).
 */
function listedOf(all: readonly Registered[], keys: string | null): Registered[] {
  const seen = new Set<string>()
  return all.filter((shortcut) => {
    const { description } = shortcut
    const id = `${shortcut.keys}\n${description}`
    if (!description || shortcut.keys === keys || seen.has(id)) return false
    seen.add(id)
    return true
  })
}

/** A line of words, its keys drawn where they put them (none drawn where an application's words name none). */
function WithKeys({ words, keys }: { words: (keys: string) => string; keys: string }) {
  const [before, ...after] = words(KEYS_MARK).split(KEYS_MARK)
  return (
    <p>
      {before}
      {after.length > 0 && (
        <>
          <Kbd keys={keys} />
          {after.join('')}
        </>
      )}
    </p>
  )
}

/**
 * The application's keyboard shortcuts, listed by group with their keys: those registered with a
 * description (`useShortcut`) and those of the page's buttons (`shortcut`), in their words, while they are on the page. `?`
 * opens and closes it, once there is a shortcut to list; AppShell draws it.
 */
export function ShortcutsDialog({ open, defaultOpen = false, onOpenChange, title: givenTitle, keys = '?' }: ShortcutsDialogProps) {
  // Its words in the provider's language, the title given over its own.
  const words = useMessages().shortcuts
  const title = givenTitle ?? words.title
  const [shown, setShown] = useControllableState(open, defaultOpen, onOpenChange)
  const registry = useShortcutRegistry()
  const all = useSyncExternalStore(registry.subscribe, registry.list, registry.list)
  const listed = shown ? listedOf(all, keys) : []
  // Closed, whether there may be one is enough: a button's words are read from the page once they are to be shown.
  const some = all.some((shortcut) => shortcut.keys !== keys && (shortcut.control || shortcut.description))

  // Its keys open it, and close it: heard while it is the dialog open (`layer`), where every other shortcut waits.
  const content = useRef<HTMLDivElement>(null)
  useShortcut(keys ?? '', () => (shown || listedOf(all, keys).length > 0) && setShown(!shown), {
    description: some ? words.showShortcuts : undefined,
    group: words.general,
    enabled: keys !== null,
    layer: content,
  })

  const groups = new Map<string, typeof listed>()
  for (const shortcut of listed) {
    // A button's own key goes with its page.
    const group = shortcut.group ?? (shortcut.control ? words.onThisPage : words.general)
    groups.set(group, [...(groups.get(group) ?? []), shortcut])
  }
  // Where buttons have a key of their own, it can be seen beside each too, while Alt is held.
  const byButtons = listed.some((shortcut) => shortcut.control)

  return (
    <Dialog open={shown} onOpenChange={setShown} title={title} size="md">
      <div ref={content} className="flex flex-col gap-5">
        {Array.from(groups.entries()).map(([group, shortcuts]) => (
          <section key={group}>
            <h3 className="mb-2 text-xs font-medium text-text-secondary">{group}</h3>
            <dl className="flex flex-col divide-y divide-border/40 text-sm">
              {shortcuts.map((shortcut) => (
                <div key={`${shortcut.keys}\n${shortcut.description}`} className="flex items-center justify-between gap-4 py-2">
                  <dt className="text-foreground">{shortcut.description}</dt>
                  <dd>
                    <Kbd keys={shortcut.keys} />
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        {(keys || byButtons) && (
          <div className="flex flex-col gap-1.5 text-xs text-muted-foreground">
            {byButtons && <WithKeys words={words.heldShows} keys="alt" />}
            {keys && <WithKeys words={words.showAgain} keys={keys} />}
          </div>
        )}
      </div>
    </Dialog>
  )
}
