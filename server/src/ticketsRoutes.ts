import { Hono } from 'hono'
import { getCookie } from 'hono/cookie'

import type { LookupShow } from './tasks/addFavorite'
import {
  buyTicket,
  type TicketCatalog,
  type TicketsDb,
} from './tasks/buyTicket'
import { findSession } from './tasks/findSession'
import { listTickets } from './tasks/listTickets'
import { parseId } from './tasks/parseId'
import { parseTicketOrder } from './tasks/parseTicketOrder'
import type { SessionStore } from './tasks/startSession'

import { SESSION_COOKIE } from './authRoutes'
import type {
  ApiError,
  Seats,
  Showtimes,
  Theaters,
  Ticket,
  Tickets,
} from './contract'

export type TicketsDeps = {
  catalog: TicketCatalog
  tickets: TicketsDb
  lookupShow: LookupShow
  sessions: SessionStore
  now: () => number
  newId: () => string
}

const notFound = (what: string) =>
  ({ error: `There is no such ${what}.` }) satisfies ApiError

/** `/tickets`: what a ticket can be bought for, and buying one. HTTP only. */
export function ticketsRoutes(deps: TicketsDeps) {
  const { catalog, tickets, sessions, now } = deps
  const routes = new Hono()

  routes.get('/theaters', (c) =>
    c.json({ items: catalog.theaters() } satisfies Theaters),
  )

  routes.get('/theaters/:theaterId/showtimes', (c) => {
    const theaterId = parseId(c.req.param('theaterId'), 'Theater id')
    if (!theaterId.ok) return c.json({ error: theaterId.error }, 400)
    const items = catalog.showtimes(theaterId.value)
    if (!items) return c.json(notFound('theater'), 404)
    return c.json({ items } satisfies Showtimes)
  })

  routes.get('/theaters/:theaterId/showtimes/:showtimeId/seats', (c) => {
    const theaterId = parseId(c.req.param('theaterId'), 'Theater id')
    const showtimeId = parseId(c.req.param('showtimeId'), 'Showtime id')
    if (!theaterId.ok) return c.json({ error: theaterId.error }, 400)
    if (!showtimeId.ok) return c.json({ error: showtimeId.error }, 400)
    const items = catalog.seats(theaterId.value, showtimeId.value)
    if (!items) return c.json(notFound('showtime'), 404)
    return c.json({ items } satisfies Seats)
  })

  // The list belongs to a user, so a guest can't see one.
  routes.get('/', async (c) => {
    c.header('Cache-Control', 'no-store')
    const user = await findSession(getCookie(c, SESSION_COOKIE), {
      sessions,
      now,
    })
    if (!user) {
      const body = { error: 'Sign in to see your tickets.' }
      return c.json(body satisfies ApiError, 401)
    }
    const body = await listTickets(tickets.forUser(user.email))
    return c.json(body satisfies Tickets)
  })

  // A ticket belongs to a user, so a guest can't buy one.
  routes.post('/', async (c) => {
    c.header('Cache-Control', 'no-store')
    const user = await findSession(getCookie(c, SESSION_COOKIE), {
      sessions,
      now,
    })
    if (!user) {
      const body = { error: 'Sign in to buy tickets.' }
      return c.json(body satisfies ApiError, 401)
    }
    const order = parseTicketOrder(await c.req.json().catch(() => null))
    if (!order.ok) return c.json({ error: order.error } satisfies ApiError, 400)

    try {
      const result = await buyTicket(order.value, {
        ...deps,
        store: tickets.forUser(user.email),
        signal: c.req.raw.signal,
      })
      if (!result.ok) {
        return c.json({ error: result.error } satisfies ApiError, 404)
      }
      return c.json(result.value satisfies Ticket, 201)
    } catch (error) {
      console.error('Show lookup failed', error)
      const body = { error: 'TVmaze did not respond. Try again later.' }
      return c.json(body satisfies ApiError, 502)
    }
  })

  return routes
}
