import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ChevronsUpDown, Pencil } from 'lucide-react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ButtonLink } from './ButtonLink.js'
import { Button } from './ui/button.js'

describe('Button', () => {
  it('draws its icon as tall as its words, at each size, an icon given its own size keeping it', () => {
    render(
      <>
        <Button size="xs" leftIcon={<Pencil />}>Change</Button>
        <Button size="sm" leftIcon={<Pencil />}>Edit</Button>
        <Button size="md" leftIcon={<Pencil className="size-5" />}>Own size</Button>
      </>,
    )
    const iconBox = (name: string) => screen.getByRole('button', { name }).querySelector('svg')!.parentElement!
    expect(screen.getByRole('button', { name: 'Change' })).toHaveClass('h-6', 'text-xs')
    // Only an inline button (xs) is small text: from sm up, its words are body-size.
    expect(screen.getByRole('button', { name: 'Edit' })).toHaveClass('h-8', 'text-sm')
    expect(iconBox('Change')).toHaveClass("[&>svg:not([class*='size-'])]:size-3")
    expect(iconBox('Edit')).toHaveClass("[&>svg:not([class*='size-'])]:size-3.5")
    // Its own size is not one the rule picks.
    expect(screen.getByRole('button', { name: 'Own size' }).querySelector('svg')).toHaveClass('size-5')
  })

  it('shows its spinner in the place of its icon where it is one, not beside it', () => {
    render(
      <Button size="icon" pending aria-label="Edit">
        <Pencil />
      </Button>,
    )
    const icons = screen.getByRole('button', { name: 'Edit' }).querySelectorAll('svg')
    expect([...icons].map((icon) => icon.classList.contains('animate-spin'))).toEqual([true])
  })

  it('cuts words longer than its room short, its icons kept whole', () => {
    render(
      <Button size="sm" className="max-w-40" rightIcon={<ChevronsUpDown />}>
        A workspace with a very long name
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'A workspace with a very long name' })
    const [words, icon] = [...button.children] as HTMLElement[]
    expect(words).toHaveClass('min-w-0', 'truncate')
    expect(icon).toHaveClass('shrink-0')
  })

  it('stands on its relief under an ink material, outlined, a filled one in the ink itself, and sinks into it at a press', () => {
    render(
      <>
        <Button>Save</Button>
        <Button variant="secondary">Cancel</Button>
        <Button variant="ghost">More</Button>
      </>,
    )
    expect(screen.getByRole('button', { name: 'Save' })).toHaveClass(
      'inked:border-(color:--ink)',
      'inked:shadow-(--ink-fill-shadow)',
      'inked:active:shadow-(--ink-fill-pressed)',
      'motion-safe:inked:active:[translate:var(--ink-fill-press)]',
    )
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveClass(
      'inked:border-(color:--ink-line)',
      'inked:shadow-(--ink-control-shadow)',
      'inked:active:shadow-(--ink-control-pressed)',
      'motion-safe:inked:active:[translate:var(--ink-control-press)]',
    )
    // A ghost has no frame to outline.
    expect(screen.getByRole('button', { name: 'More' }).className).not.toContain('inked:')
  })

  it('sizes a ButtonLink\'s icons the same way', () => {
    render(
      <ButtonLink href="/orders" size="sm" leftIcon={<Pencil />}>
        Orders
      </ButtonLink>,
    )
    expect(screen.getByRole('link', { name: 'Orders' }).querySelector('svg')!.parentElement).toHaveClass(
      "[&>svg:not([class*='size-'])]:size-3.5",
    )
  })
})

describe('a button told whether its action is done', () => {
  const save = (props: { pending?: boolean; done?: boolean; disabled?: boolean; doneText?: string } = {}) => (
    <Button leftIcon={<Pencil />} loadingText="Saving" doneText="Saved" done={false} {...props}>
      Save
    </Button>
  )
  const button = () => screen.getByRole('button')
  /** The check drawn, not the room kept for it. */
  const check = () => button().querySelector('path[d^="M4 12"]')
  const heard = () => document.querySelector('[data-ioiti-announcer="polite"]')?.textContent ?? ''
  const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))

  afterEach(() => vi.useRealTimers())

  it('draws its check as the action ends done, says so for a moment, then is itself again', () => {
    vi.useFakeTimers()
    const { rerender } = render(save())
    expect(button()).toHaveAccessibleName('Save')
    rerender(save({ pending: true }))
    expect(button()).toHaveAccessibleName('Saving')
    expect(button()).toBeDisabled()
    expect(check()).toBeNull()

    // TanStack Query's result: isPending false and isSuccess true at once, the form no longer changed.
    rerender(save({ done: true, disabled: true }))
    expect(button()).toHaveAccessibleName('Saved')
    expect(check()).not.toBeNull()
    // Nothing left to press it for, what it did is still said at full strength.
    expect(button()).toBeDisabled()
    expect(button()).not.toHaveClass('opacity-50')
    wait(60)
    expect(heard()).toBe('Saved')

    wait(1439)
    expect(button()).toHaveAccessibleName('Saved')
    wait(1)
    expect(button()).toHaveAccessibleName('Save')
    expect(button()).toHaveClass('opacity-50')
    expect(check()).toBeNull()
    // Still done, as a mutation is until the next one: said once.
    rerender(save({ done: true }))
    expect(button()).toHaveAccessibleName('Save')
  })

  it('fades in the words that take the place of others, and leaves the same ones where they are', () => {
    const plain = (props: { pending?: boolean; done?: boolean }) => <Button leftIcon={<Pencil />} doneText="Saved" done={false} {...props}>Save</Button>
    const fading = () => [...button().querySelectorAll('.transition-opacity')].map((face) => face.textContent)
    const { rerender } = render(plain({}))
    // Its spinner in the place of its icon: "Save" went and came back with it.
    rerender(plain({ pending: true }))
    expect(button()).toHaveAccessibleName('Save')
    expect(fading()).toEqual([])
    rerender(plain({ done: true }))
    expect(fading()).toEqual(['Saved'])
  })

  it('says it again for the next one, and not while that one is under way', () => {
    const { rerender } = render(save({ pending: true }))
    rerender(save({ done: true }))
    expect(button()).toHaveAccessibleName('Saved')
    rerender(save({ pending: true }))
    expect(button()).toHaveAccessibleName('Saving')
    rerender(save({ done: true }))
    expect(button()).toHaveAccessibleName('Saved')
  })

  it('says nothing of an action that failed, nor of one done before it was drawn', () => {
    const { rerender, unmount } = render(save({ pending: true }))
    rerender(save({ pending: false }))
    expect(button()).toHaveAccessibleName('Save')
    unmount()
    render(save({ done: true }))
    expect(button()).toHaveAccessibleName('Save')
  })

  it('keeps the room of its widest words from the start, in one cell; a button told nothing is as it was', () => {
    const { rerender } = render(save())
    const cell = button().firstElementChild!
    expect([...cell.children].map((face) => face.textContent)).toEqual(['Save', 'Saving', 'Saved'])
    for (const face of cell.children) expect(face).toHaveClass('col-start-1', 'row-start-1')
    // Out of sight and unheard, the spinner still: it turns while it is shown.
    expect([...cell.children].map((face) => (face as HTMLElement).style.visibility)).toEqual(['', 'hidden', 'hidden'])
    expect(button().querySelector('.animate-spin')).toBeNull()
    rerender(save({ pending: true }))
    expect(button().querySelector('.animate-spin')).not.toBeNull()

    rerender(<Button loadingText="Saving">Save</Button>)
    // Its words, and the mark by which it knows its width (Reshape), which is not drawn.
    expect(button().querySelectorAll(':scope > :not([hidden])')).toHaveLength(1)
    expect(button()).toHaveTextContent(/^Save$/)
  })

  it('draws its check before its own words where it has none for it, and alone in a button that is an icon', async () => {
    const { rerender } = render(save({ pending: true, doneText: undefined }))
    rerender(save({ done: true, doneText: undefined }))
    expect(button()).toHaveAccessibleName('Save')
    expect(check()).not.toBeNull()

    const icon = (done: boolean) => (
      <Button key="icon" size="icon" aria-label="Save" done={done} doneText="Saved">
        <Pencil />
      </Button>
    )
    rerender(icon(false))
    rerender(icon(true))
    expect(check()!.closest('span')!.children).toHaveLength(1)
    await waitFor(() => expect(heard()).toBe('Saved'))
  })
})

describe('ButtonLink', () => {
  it('leads where its href says, a button that cannot be pressed with nowhere to go, in the tone of its variant', () => {
    render(
      <>
        <ButtonLink href="/orders/new">New order</ButtonLink>
        <ButtonLink href={null}>Nowhere</ButtonLink>
        <ButtonLink href="/orders/7" variant="danger">
          Cancel order
        </ButtonLink>
        <ButtonLink href={null} variant="danger">
          Nothing to cancel
        </ButtonLink>
      </>,
    )
    expect(screen.getByRole('link', { name: 'New order' })).toHaveAttribute('href', '/orders/new')
    expect(screen.getByRole('button', { name: 'Nowhere' })).toBeDisabled()
    expect(screen.getByRole('link', { name: 'Cancel order' })).toHaveClass('text-negative')
    expect(screen.getByRole('button', { name: 'Nothing to cancel' })).toHaveClass('text-negative')
  })

  it('is on its way while pending: a spinner, said busy, and a click that does nothing more', () => {
    const clicked = vi.fn()
    render(
      <>
        <ButtonLink href="/sign-in/gitea" reloadDocument pending onClick={clicked}>
          Gitea
        </ButtonLink>
        <ButtonLink href={null} pending>
          Nowhere
        </ButtonLink>
      </>,
    )
    const link = screen.getByRole('link', { name: 'Gitea' })
    expect(link).toHaveAttribute('aria-busy', 'true')
    expect(link).toHaveAttribute('aria-disabled', 'true')
    expect(link.querySelector('svg')).toHaveClass('motion-safe:animate-spin')
    // Cancelled: the browser is on its way already.
    expect(fireEvent.click(link)).toBe(false)
    expect(clicked).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Nowhere' })).toHaveAttribute('aria-busy', 'true')
  })
})
