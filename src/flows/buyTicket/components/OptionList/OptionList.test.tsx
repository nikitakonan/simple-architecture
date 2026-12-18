import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { OptionList } from '.'

const CHOICES = [
  { key: '1', label: 'Aurora', detail: '1 Main St', selected: false },
  {
    key: '2',
    label: 'A1',
    detail: null,
    accessibleName: 'Seat A1',
    selected: true,
  },
]

function setup(props: Partial<Parameters<typeof OptionList>[0]> = {}) {
  const handlers = { onRetry: vi.fn(), onSelect: vi.fn() }
  render(
    <OptionList
      label="Options"
      status="success"
      error={null}
      choices={CHOICES}
      {...handlers}
      {...props}
    />,
  )
  return handlers
}

describe('OptionList', () => {
  it('lists the options and marks the chosen one', async () => {
    const { onSelect } = setup()

    const list = screen.getByRole('list', { name: 'Options' })
    expect(list).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Seat A1' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await userEvent.click(screen.getByRole('button', { name: /Aurora/ }))
    expect(onSelect).toHaveBeenCalledWith(0)
  })

  it('shows loading', () => {
    setup({ status: 'loading' })
    expect(screen.getByRole('status')).toHaveTextContent('Loading…')
  })

  it('shows the error with a retry', async () => {
    const { onRetry } = setup({ status: 'error', error: 'Down.' })

    expect(screen.getByRole('alert')).toHaveTextContent('Down.')
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalled()
  })

  it('says when there is nothing to choose', () => {
    setup({ choices: [] })
    expect(screen.getByText('Nothing to choose from yet.')).toBeInTheDocument()
  })
})
