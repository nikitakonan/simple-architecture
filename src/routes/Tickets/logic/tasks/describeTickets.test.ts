import type { Ticket } from '~/api/types'

import { describeTickets } from './describeTickets'

function ticket(id: string, startsAt: string): Ticket {
  return {
    id,
    show: {
      id: 1,
      name: 'Lost',
      genres: [],
      status: 'Ended',
      premiered: null,
      network: null,
      webChannel: null,
      image: null,
      summary: null,
    },
    theater: { id: 1, name: 'Aurora', address: '1 Main St' },
    showtime: { id: 1, startsAt },
    seat: { id: 'A1', row: 'A', number: 1 },
    purchasedAt: '2027-01-01T00:00:00.000Z',
  }
}

const NOW = Date.parse('2027-01-02T00:00:00.000Z')

describe('describeTickets', () => {
  it('marks a showtime before now as past', () => {
    const [view] = describeTickets(
      [ticket('a', '2027-01-01T19:00:00.000Z')],
      NOW,
    )

    expect(view).toMatchObject({
      id: 'a',
      showName: 'Lost',
      theaterName: 'Aurora',
      address: '1 Main St',
      seat: 'A1',
      isPast: true,
    })
  })

  it('keeps an upcoming showtime not past', () => {
    const [view] = describeTickets(
      [ticket('a', '2027-01-03T19:00:00.000Z')],
      NOW,
    )

    expect(view.isPast).toBe(false)
  })
})
