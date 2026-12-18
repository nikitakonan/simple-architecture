import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { usePresenter } from './logic/usePresenter'

import { renderWithRouter } from '~/test/renderWithRouter'
import { Seat } from '.'

vi.mock('./logic/usePresenter')

const CHOICES = [
  { key: '1', label: 'First', detail: null, selected: false },
  { key: '2', label: 'Second', detail: null, selected: true },
]

describe('Seat', () => {
  it('lists the options of the step and chooses one', async () => {
    const choose = vi.fn()
    vi.mocked(usePresenter).mockReturnValue({
      status: 'success',
      error: null,
      retry: vi.fn(),
      choices: CHOICES,
      choose,
    })

    renderWithRouter(<Seat />, '/buy/seat')

    expect(
      screen.getByRole('heading', { name: 'Choose a seat' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Seats' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'First' }))
    expect(choose).toHaveBeenCalledWith(0)
  })
})
