import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { usePresenter } from './logic/usePresenter'

import { renderWithRouter } from '~/test/renderWithRouter'
import { Summary } from '.'

vi.mock('./logic/usePresenter')

const ROWS = [
  { label: 'Show', value: 'Lost', detail: null },
  { label: 'Theater', value: 'Aurora', detail: '1 Main St' },
]

function setup(state: Partial<ReturnType<typeof usePresenter>> = {}) {
  const confirm = vi.fn()
  vi.mocked(usePresenter).mockReturnValue({
    rows: ROWS,
    isSubmitting: false,
    error: null,
    confirm,
    ...state,
  })
  renderWithRouter(<Summary />, '/buy/summary')
  return { confirm }
}

describe('Summary', () => {
  it('shows the purchase and buys the ticket', async () => {
    const { confirm } = setup()

    expect(screen.getByText('Lost')).toBeInTheDocument()
    expect(screen.getByText('1 Main St')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Buy ticket' }))
    expect(confirm).toHaveBeenCalled()
  })

  it('shows the error and disables the button while buying', () => {
    setup({ error: 'Nope.', isSubmitting: true })

    expect(screen.getByRole('alert')).toHaveTextContent('Nope.')
    expect(screen.getByRole('button', { name: 'Buying…' })).toBeDisabled()
  })
})
