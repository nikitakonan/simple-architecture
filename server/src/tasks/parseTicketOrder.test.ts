import { describe, expect, it } from 'vitest'

import { parseTicketOrder } from './parseTicketOrder'

const ORDER = { showId: 7, theaterId: 1, showtimeId: 2, seatId: 'A1' }

describe('parseTicketOrder', () => {
  it('accepts a complete order', () => {
    expect(parseTicketOrder({ ...ORDER, extra: true })).toEqual({
      ok: true,
      value: ORDER,
    })
  })

  it.each([
    null,
    'text',
    { ...ORDER, showId: 0 },
    { ...ORDER, theaterId: '1' },
    { ...ORDER, showtimeId: 1.5 },
  ])('refuses ids that are not positive integers: %o', (body) => {
    expect(parseTicketOrder(body)).toEqual({
      ok: false,
      error: 'showId, theaterId and showtimeId must be positive integers.',
    })
  })

  it.each(['', 3, undefined])('refuses the seat %o', (seatId) => {
    expect(parseTicketOrder({ ...ORDER, seatId })).toEqual({
      ok: false,
      error: 'seatId is required.',
    })
  })
})
