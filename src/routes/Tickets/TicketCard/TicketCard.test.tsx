import { render, screen } from '@testing-library/react'

import { TicketCard } from '.'

function renderCard(isPast = false) {
  return render(
    <ul>
      <TicketCard
        showName="Lost"
        showtime="Fri 1 Jan, 19:00"
        theaterName="Aurora Cinema"
        address="12 Lantern Street"
        seat="A1"
        isPast={isPast}
      />
    </ul>,
  )
}

describe('TicketCard', () => {
  it('shows the show, time, theater and seat', () => {
    renderCard()

    expect(screen.getByRole('heading', { name: 'Lost' })).toBeInTheDocument()
    expect(screen.getByText('Fri 1 Jan, 19:00')).toBeInTheDocument()
    expect(screen.getByText('Aurora Cinema · Seat A1')).toBeInTheDocument()
    expect(screen.getByText('12 Lantern Street')).toBeInTheDocument()
    expect(screen.queryByText('Past')).not.toBeInTheDocument()
  })

  it('marks a past show', () => {
    renderCard(true)

    expect(screen.getByText('Past')).toBeInTheDocument()
  })
})
