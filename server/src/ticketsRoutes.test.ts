import { describe, expect, it, vi } from 'vitest'

import type { Seats, Showtimes, Theaters, Ticket, Tickets } from './contract'
import { ORIGIN, setup, tvmazeShow } from './favoritesRoutes.testUtils'

const ORDER = { showId: 7, theaterId: 1, showtimeId: 1, seatId: 'A1' }

/** POST /tickets with `body`, as the user of `cookie` (none: a guest). */
async function buy(body: unknown, cookie?: string) {
  const api = setup(vi.fn(async (id: number) => tvmazeShow(id, 'Lost')))
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Origin: ORIGIN,
  }
  if (cookie !== undefined) headers.Cookie = await api.logIn(cookie)
  return api.app.request(
    '/tickets',
    { method: 'POST', headers, body: JSON.stringify(body) },
    { ALLOWED_ORIGINS: ORIGIN },
  )
}

describe('/tickets', () => {
  it('lists theaters, then the showtimes and seats of one', async () => {
    const { request } = setup()
    const get = async <T>(path: string) =>
      (await (await request('GET', path, {})).json()) as T

    expect((await get<Theaters>('/tickets/theaters')).items).toHaveLength(10)
    const showtimes = await get<Showtimes>('/tickets/theaters/1/showtimes')
    expect(showtimes.items).toHaveLength(10)
    const seats = await get<Seats>('/tickets/theaters/1/showtimes/1/seats')
    expect(seats.items).toHaveLength(10)
  })

  it.each([
    ['/tickets/theaters/abc/showtimes', 400],
    ['/tickets/theaters/99/showtimes', 404],
    ['/tickets/theaters/1/showtimes/99/seats', 404],
    ['/tickets/theaters/1/showtimes/x/seats', 400],
  ])('answers %s with %i', async (path, status) => {
    const { request } = setup()
    expect((await request('GET', path, {})).status).toBe(status)
  })

  it('sells a signed-in user a ticket', async () => {
    const response = await buy(ORDER, 'ann@example.com')

    expect(response.status).toBe(201)
    expect(response.headers.get('Cache-Control')).toBe('no-store')
    const ticket = (await response.json()) as Ticket
    expect(ticket).toMatchObject({
      show: { id: 7, name: 'Lost' },
      theater: { id: 1 },
      showtime: { id: 1 },
      seat: { id: 'A1' },
    })
  })

  it('refuses a guest', async () => {
    const response = await buy(ORDER)

    expect(response.status).toBe(401)
    await expect(response.json()).resolves.toEqual({
      error: 'Sign in to buy tickets.',
    })
  })

  it('refuses an invalid order and an unknown seat', async () => {
    expect((await buy({}, 'ann@example.com')).status).toBe(400)
    const unknown = await buy({ ...ORDER, seatId: 'Z9' }, 'ann@example.com')
    expect(unknown.status).toBe(404)
  })

  it("lists only the signed-in user's tickets", async () => {
    const api = setup(vi.fn(async (id: number) => tvmazeShow(id, 'Lost')))
    const call = (method: string, cookie: string, body?: unknown) =>
      api.app.request(
        '/tickets',
        {
          method,
          headers: {
            Origin: ORIGIN,
            Cookie: cookie,
            'Content-Type': 'application/json',
          },
          body: body === undefined ? undefined : JSON.stringify(body),
        },
        { ALLOWED_ORIGINS: ORIGIN },
      )

    const ann = await api.logIn('alice@example.com')
    await call('POST', ann, ORDER)
    const bob = await api.logIn('bob@example.com')

    const response = await call('GET', ann)
    expect(response.headers.get('Cache-Control')).toBe('no-store')
    const annTickets = (await response.json()) as Tickets
    expect(annTickets.items).toHaveLength(1)
    const bobTickets = (await (await call('GET', bob)).json()) as Tickets
    expect(bobTickets.items).toHaveLength(0)
  })

  it('refuses a guest to list tickets', async () => {
    const api = setup()
    const response = await api.app.request(
      '/tickets',
      { method: 'GET', headers: { Origin: ORIGIN } },
      { ALLOWED_ORIGINS: ORIGIN },
    )

    expect(response.status).toBe(401)
    await expect(response.json()).resolves.toEqual({
      error: 'Sign in to see your tickets.',
    })
  })
})
