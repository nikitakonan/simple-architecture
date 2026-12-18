import { purchaseStore } from '~/flows/buyTicket/stores/purchaseStore'

import { startPurchase } from './startPurchase'

import { track } from '~/libs/analytics/adapters'

const lost = { id: 1, name: 'Lost' }
const theater = { id: 2, name: 'Aurora', address: '1 Main St' }

describe('startPurchase', () => {
  const navigate = vi.fn()
  afterEach(() => navigate.mockClear())

  it('starts a purchase for a new show at the first step', () => {
    purchaseStore.setState({ show: { id: 9, name: 'Fargo' }, theater })

    startPurchase(lost, navigate)

    expect(purchaseStore.getState()).toEqual({
      show: lost,
      theater: null,
      showtime: null,
      seat: null,
    })
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/buy/theater', {
      replace: true,
    })
    expect(track).toHaveBeenCalledExactlyOnceWith('ticket_purchase_started', {
      showId: 1,
      showName: 'Lost',
    })
  })

  it('keeps the choices made for the same show', () => {
    purchaseStore.setState({ show: lost, theater })

    startPurchase(lost, navigate)

    expect(purchaseStore.getState().theater).toEqual(theater)
  })

  it('goes on with the purchase in progress without a show', () => {
    purchaseStore.setState({ show: lost, theater })

    startPurchase(null, navigate)

    expect(purchaseStore.getState()).toMatchObject({ show: lost, theater })
    expect(navigate).toHaveBeenCalledWith('/buy/theater', { replace: true })
    expect(track).not.toHaveBeenCalled()
  })
})
