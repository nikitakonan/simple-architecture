import { screen } from '@testing-library/react'

import { usePresenter } from './logic/usePresenter'

import { renderWithRouter } from '~/test/renderWithRouter'
import { TicketsTab } from '.'

vi.mock('./logic/usePresenter')

const base = {
  isLoading: false,
  isError: false,
  error: null,
  reload: vi.fn(),
  tickets: [],
}

describe('TicketsTab', () => {
  it('shows the empty state when there are no tickets', () => {
    vi.mocked(usePresenter).mockReturnValue(base)

    renderWithRouter(<TicketsTab />)

    expect(screen.getByText('No upcoming shows here yet.')).toBeInTheDocument()
  })

  it('lists the tickets, marking the past ones', () => {
    vi.mocked(usePresenter).mockReturnValue({
      ...base,
      tickets: [
        {
          id: 'a',
          showName: 'Lost',
          showtime: 'Fri 1 Jan, 19:00',
          theaterName: 'Aurora Cinema',
          address: '12 Lantern Street',
          seat: 'A1',
          isPast: true,
        },
      ],
    })

    renderWithRouter(<TicketsTab />)

    expect(screen.getByRole('heading', { name: 'Lost' })).toBeInTheDocument()
    expect(screen.getByText('Aurora Cinema · Seat A1')).toBeInTheDocument()
    expect(screen.getByText('Past')).toBeInTheDocument()
  })

  it('shows the error with a retry button', () => {
    vi.mocked(usePresenter).mockReturnValue({
      ...base,
      isError: true,
      error: 'TVmaze did not respond.',
    })

    renderWithRouter(<TicketsTab />)

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Try again' }),
    ).toBeInTheDocument()
  })
})
