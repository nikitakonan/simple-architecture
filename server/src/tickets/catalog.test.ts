import { describe, expect, it } from 'vitest'

import { createTicketCatalog } from './catalog'

const NOW = Date.UTC(2026, 11, 16, 20, 30)

describe('createTicketCatalog', () => {
  const catalog = createTicketCatalog(() => NOW)

  it('has ten theaters with unique ids', () => {
    const ids = catalog.theaters().map(({ id }) => id)
    expect(ids).toHaveLength(10)
    expect(new Set(ids).size).toBe(10)
  })

  it('lists ten upcoming showtimes from tomorrow, three a day', () => {
    const showtimes = catalog.showtimes(1) ?? []

    expect(showtimes).toHaveLength(10)
    expect(showtimes.slice(0, 4)).toEqual([
      { id: 1, startsAt: '2026-12-17T11:00:00.000Z' },
      { id: 2, startsAt: '2026-12-17T15:00:00.000Z' },
      { id: 3, startsAt: '2026-12-17T19:00:00.000Z' },
      { id: 4, startsAt: '2026-12-18T11:00:00.000Z' },
    ])
    expect(showtimes.every(({ startsAt }) => Date.parse(startsAt) > NOW)).toBe(
      true,
    )
  })

  it('lists ten seats in two rows', () => {
    const seats = catalog.seats(1, 1) ?? []

    expect(seats).toHaveLength(10)
    expect(seats[0]).toEqual({ id: 'A1', row: 'A', number: 1 })
    expect(seats[9]).toEqual({ id: 'B5', row: 'B', number: 5 })
  })

  it('has nothing for an unknown theater or showtime', () => {
    expect(catalog.showtimes(99)).toBeNull()
    expect(catalog.seats(99, 1)).toBeNull()
    expect(catalog.seats(1, 99)).toBeNull()
  })
})
