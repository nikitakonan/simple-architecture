import { purchaseStore } from '~/flows/buyTicket/stores/purchaseStore'

import { chooseTheater } from './chooseTheater'

const aurora = { id: 1, name: 'Aurora', address: '1 Main St' }
const lumen = { id: 2, name: 'Lumen', address: '2 Main St' }
const showtime = { id: 3, startsAt: '2026-12-17T15:00:00.000Z' }
const seat = { id: 'A1', row: 'A', number: 1 }

describe('chooseTheater', () => {
  it('picks another theater, clears the later choices and goes on', () => {
    purchaseStore.setState({ theater: aurora, showtime, seat })
    const navigate = vi.fn()

    chooseTheater(lumen, navigate)

    expect(purchaseStore.getState()).toMatchObject({
      theater: lumen,
      showtime: null,
      seat: null,
    })
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/buy/showtime')
  })

  it('keeps the later choices for the same theater', () => {
    purchaseStore.setState({ theater: aurora, showtime, seat })

    chooseTheater(aurora, vi.fn())

    expect(purchaseStore.getState()).toMatchObject({ showtime, seat })
  })
})
