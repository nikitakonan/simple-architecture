import { purchaseStore } from '~/flows/buyTicket/stores/purchaseStore'

import { chooseShowtime } from './chooseShowtime'

const early = { id: 1, startsAt: '2026-12-17T11:00:00.000Z' }
const late = { id: 2, startsAt: '2026-12-17T19:00:00.000Z' }
const seat = { id: 'A1', row: 'A', number: 1 }

describe('chooseShowtime', () => {
  it('picks another time, clears the seat and goes on', () => {
    purchaseStore.setState({ showtime: early, seat })
    const navigate = vi.fn()

    chooseShowtime(late, navigate)

    expect(purchaseStore.getState()).toMatchObject({
      showtime: late,
      seat: null,
    })
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/buy/seat')
  })

  it('keeps the seat for the same time', () => {
    purchaseStore.setState({ showtime: early, seat })

    chooseShowtime(early, vi.fn())

    expect(purchaseStore.getState().seat).toEqual(seat)
  })
})
