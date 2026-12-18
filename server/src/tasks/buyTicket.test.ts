import { describe, expect, it, vi } from 'vitest'

import { buyTicket } from './buyTicket'
import { FAKE_CATALOG, fakeTickets } from './testing/fakeTickets'

import type { TvmazeShow } from '../tvmaze/types'

const lost = { id: 7, name: 'Lost', genres: [] } as unknown as TvmazeShow
const ORDER = { showId: 7, theaterId: 1, showtimeId: 1, seatId: 'A1' }

function setup(
  lookupShow = vi.fn(async (): Promise<TvmazeShow | null> => lost),
) {
  const tickets = fakeTickets()
  const deps = {
    catalog: FAKE_CATALOG,
    store: tickets.store,
    lookupShow,
    now: () => Date.UTC(2026, 11, 16),
    newId: () => 'ticket-1',
  }
  return { deps, tickets, lookupShow }
}

describe('buyTicket', () => {
  it('keeps a ticket with the chosen show, theater, time and seat', async () => {
    const { deps, tickets } = setup()

    const result = await buyTicket(ORDER, deps)

    expect(result).toEqual({
      ok: true,
      value: expect.objectContaining({
        id: 'ticket-1',
        show: expect.objectContaining({ id: 7, name: 'Lost' }),
        theater: { id: 1, name: 'Aurora', address: '1 Main St' },
        showtime: { id: 1, startsAt: '2027-01-01T19:00:00.000Z' },
        seat: { id: 'A1', row: 'A', number: 1 },
        purchasedAt: '2026-12-16T00:00:00.000Z',
      }),
    })
    expect(tickets.items).toHaveLength(1)
  })

  it.each([
    [{ theaterId: 2 }, 'There is no such theater.'],
    [{ showtimeId: 2 }, 'There is no such showtime.'],
    [{ seatId: 'Z9' }, 'There is no such seat.'],
  ])('refuses %o', async (change, error) => {
    const { deps, tickets, lookupShow } = setup()

    const result = await buyTicket({ ...ORDER, ...change }, deps)

    expect(result).toEqual({ ok: false, error })
    expect(lookupShow).not.toHaveBeenCalled()
    expect(tickets.items).toEqual([])
  })

  it('refuses a show TVmaze does not know', async () => {
    const { deps, tickets } = setup(vi.fn(async () => null))

    const result = await buyTicket(ORDER, deps)

    expect(result).toEqual({ ok: false, error: 'There is no such show.' })
    expect(tickets.items).toEqual([])
  })
})
