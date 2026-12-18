import type { TicketCatalog } from '../tasks/buyTicket'

import type { Seat, Showtime, Theater } from '../contract'

// Hardcoded on purpose: the purchase flow is about the app's structure, not
// about running a cinema. Every theater has the same showtimes and seats.

const THEATERS: Theater[] = [
  { id: 1, name: 'Aurora Cinema', address: '12 Lantern Street' },
  { id: 2, name: 'Lumen Hall', address: '4 Old Mill Road' },
  { id: 3, name: 'Starlight Screens', address: '88 Harbor Avenue' },
  { id: 4, name: 'Northside Picturehouse', address: '31 Birch Lane' },
  { id: 5, name: 'The Velvet Room', address: '7 Market Square' },
  { id: 6, name: 'Harbor Cinema', address: '2 Pier Walk' },
  { id: 7, name: 'Orbit Big Screen', address: '150 Comet Boulevard' },
  { id: 8, name: 'Little Reel', address: '19 Cedar Court' },
  { id: 9, name: 'Moonrise Theater', address: '63 Hilltop Drive' },
  { id: 10, name: 'Central Projector', address: '1 Station Plaza' },
]

const SEATS: Seat[] = ['A', 'B'].flatMap((row) =>
  [1, 2, 3, 4, 5].map((number) => ({ id: `${row}${number}`, row, number })),
)

const DAY_MS = 24 * 60 * 60 * 1000
// Three sessions a day, in UTC, over the next four days: ten in all.
const HOURS_UTC = [11, 15, 19]
const SHOWTIME_COUNT = 10

/** The next ten showtimes, from tomorrow, so they are always upcoming. */
function listShowtimes(now: number): Showtime[] {
  const today = Math.floor(now / DAY_MS) * DAY_MS
  return Array.from({ length: SHOWTIME_COUNT }, (_, index) => {
    const day = Math.floor(index / HOURS_UTC.length) + 1
    const hour = HOURS_UTC[index % HOURS_UTC.length]
    const startsAt = today + day * DAY_MS + hour * 60 * 60 * 1000
    return { id: index + 1, startsAt: new Date(startsAt).toISOString() }
  })
}

/** The theaters, showtimes and seats a ticket can be bought for. */
export function createTicketCatalog(now: () => number): TicketCatalog {
  const hasTheater = (id: number) =>
    THEATERS.some((theater) => theater.id === id)

  return {
    theaters: () => structuredClone(THEATERS),
    showtimes: (theaterId) =>
      hasTheater(theaterId) ? listShowtimes(now()) : null,
    seats: (theaterId, showtimeId) => {
      const showtimes = hasTheater(theaterId) ? listShowtimes(now()) : []
      const exists = showtimes.some(({ id }) => id === showtimeId)
      return exists ? structuredClone(SEATS) : null
    },
  }
}
