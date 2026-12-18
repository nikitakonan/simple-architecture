import type { TicketOrder } from '../contract'

export type ParsedTicketOrder =
  | { ok: true; value: TicketOrder }
  | { ok: false; error: string }

const isId = (value: unknown): value is number =>
  Number.isSafeInteger(value) && (value as number) > 0

/** Validates the body of `POST /tickets`; the catalog checks the rest. */
export function parseTicketOrder(body: unknown): ParsedTicketOrder {
  const order = (typeof body === 'object' && body !== null ? body : {}) as {
    [key in keyof TicketOrder]?: unknown
  }
  const { showId, theaterId, showtimeId, seatId } = order
  if (!isId(showId) || !isId(theaterId) || !isId(showtimeId)) {
    return {
      ok: false,
      error: 'showId, theaterId and showtimeId must be positive integers.',
    }
  }
  if (typeof seatId !== 'string' || seatId === '') {
    return { ok: false, error: 'seatId is required.' }
  }
  return { ok: true, value: { showId, theaterId, showtimeId, seatId } }
}
