// An agent's work as it is written: what comes makes its room, what is under way becomes what it made.
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { PromptComposer } from './PromptComposer.js'
import { AIAgentActivity } from './ui/ai-agent-activity.js'
import type { AgentActivityItemData } from './ui/ai-agent-activity.js'
import { AIResponse } from './ui/ai-response.js'

const step = (id: string, status: AgentActivityItemData['status']): AgentActivityItemData => ({ id, type: 'thinking', title: `Step ${id}`, status })

describe('a step of an agent', () => {
  it('ends in a drawn check, its line growing to the next', () => {
    const { container, rerender } = render(<AIAgentActivity activities={[step('1', 'running')]} />)
    expect(container.querySelector('.origin-top')).toBeNull()
    rerender(<AIAgentActivity activities={[step('1', 'success'), step('2', 'running')]} />)
    expect(screen.getByText('Step 2')).toBeInTheDocument()
    expect(container.querySelectorAll('.origin-top')).toHaveLength(1)
    expect(container.querySelector('.lucide-check')).toBeNull()
  })

  it('is there with its check when it was done before', () => {
    const { container } = render(<AIAgentActivity activities={[step('1', 'success'), step('2', 'success')]} />)
    expect(container.querySelector('.origin-top')).toBeNull()
    expect(container.querySelectorAll('.lucide-check')).toHaveLength(2)
  })
})

describe('an answer', () => {
  it('has its first words at once, what it was doing leaving unread', async () => {
    const thinking = { label: 'Reading the orders' }
    const { rerender } = render(<AIResponse status="generating" thinking={thinking} />)
    rerender(<AIResponse status="streaming" content="Twelve orders" thinking={thinking} />)
    expect(screen.getByText('Twelve orders')).toBeInTheDocument()
    expect(screen.queryByRole('status', { name: 'Generating' })).not.toBeInTheDocument()
    await waitFor(() => expect(screen.queryAllByText('Reading the orders')).toHaveLength(0))
  })
})

describe('a prompt', () => {
  it('is sent, then stopped, by the button in one place', async () => {
    const user = userEvent.setup()
    const [onSubmit, onStop] = [vi.fn(), vi.fn()]
    const { rerender } = render(<PromptComposer label="Ask" onSubmit={onSubmit} onStop={onStop} />)
    await user.type(screen.getByRole('textbox', { name: 'Ask' }), 'Hello')
    await user.click(screen.getByRole('button', { name: /send/i }))
    expect(onSubmit).toHaveBeenCalledWith('Hello')
    rerender(<PromptComposer label="Ask" onSubmit={onSubmit} onStop={onStop} pending />)
    expect(screen.queryByRole('button', { name: /send/i })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /stop/i }))
    expect(onStop).toHaveBeenCalled()
  })
})
