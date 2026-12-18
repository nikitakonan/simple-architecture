import { describe, expect, it } from 'vitest'

import type { TicketsStore } from './buyTicket'
import { listTickets } from './listTickets'

import type { Ticket } from '../contract'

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

function store(...tickets: Ticket[]): TicketsStore {
  return { list: async () => [...tickets], add: async () => {} }
}

describe('listTickets', () => {
  it('sorts the tickets by showtime, soonest first', async () => {
    const items = await listTickets(
      store(
        ticket('b', '2027-01-03T19:00:00.000Z'),
        ticket('a', '2027-01-01T11:00:00.000Z'),
        ticket('c', '2027-01-02T15:00:00.000Z'),
      ),
    )

    expect(items.items.map((item) => item.id)).toEqual(['a', 'c', 'b'])
  })

  it('answers an empty list for a user with no tickets', async () => {
    await expect(listTickets(store())).resolves.toEqual({ items: [] })
  })
})
