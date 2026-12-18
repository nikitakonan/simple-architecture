import { purchaseStore } from '~/flows/buyTicket/stores/purchaseStore'

import { chooseSeat } from './chooseSeat'

describe('chooseSeat', () => {
  it('picks the seat and opens the summary', () => {
    const seat = { id: 'B2', row: 'B', number: 2 }
    const navigate = vi.fn()

    chooseSeat(seat, navigate)

    expect(purchaseStore.getState().seat).toEqual(seat)
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/buy/summary')
  })
})
