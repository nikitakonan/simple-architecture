import type { Ticket } from '~/api/types'

import { formatShowtime } from '../utils/formatShowtime'

/** One ticket, ready to show: the labeled time and whether it is past. */
export type TicketView = {
  id: string
  showName: string
  theaterName: string
  address: string
  seat: string
  showtime: string
  isPast: boolean
}

/** Turns the tickets into what the cards show, marking the past ones. */
export function describeTickets(tickets: Ticket[], now: number): TicketView[] {
  return tickets.map((ticket) => ({
    id: ticket.id,
    showName: ticket.show.name,
    theaterName: ticket.theater.name,
    address: ticket.theater.address,
    seat: ticket.seat.id,
    showtime: formatShowtime(ticket.showtime.startsAt),
    isPast: Date.parse(ticket.showtime.startsAt) < now,
  }))
}
