import { purchaseStore } from '~/flows/buyTicket/stores/purchaseStore'

import { BUY_ERROR, confirmPurchase, INCOMPLETE } from './confirmPurchase'

import { track } from '~/libs/analytics/adapters'

const COMPLETE = {
  show: { id: 1, name: 'Lost' },
  theater: { id: 2, name: 'Aurora', address: '1 Main St' },
  showtime: { id: 3, startsAt: '2026-12-17T15:00:00.000Z' },
  seat: { id: 'A1', row: 'A', number: 1 },
}

describe('confirmPurchase', () => {
  const navigate = vi.fn()
  afterEach(() => navigate.mockClear())

  it('buys the ticket, opens the tickets and forgets the purchase', async () => {
    purchaseStore.setState(COMPLETE)
    const api = { buyTicket: vi.fn().mockResolvedValue({}) }

    await expect(confirmPurchase(api, navigate)).resolves.toBeNull()

    expect(api.buyTicket).toHaveBeenCalledWith({
      showId: 1,
      theaterId: 2,
      showtimeId: 3,
      seatId: 'A1',
    })
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/profile/tickets', {
      replace: true,
    })
    expect(purchaseStore.getState().show).toBeNull()
    expect(track).toHaveBeenCalledExactlyOnceWith('ticket_purchased', {
      showId: 1,
      showName: 'Lost',
      theaterName: 'Aurora',
      seatId: 'A1',
    })
  })

  it('keeps the purchase and returns an error when buying fails', async () => {
    purchaseStore.setState(COMPLETE)
    const api = { buyTicket: vi.fn().mockRejectedValue(new Error('down')) }

    await expect(confirmPurchase(api, navigate)).resolves.toBe(BUY_ERROR)

    expect(navigate).not.toHaveBeenCalled()
    expect(purchaseStore.getState()).toEqual(COMPLETE)
    expect(track).toHaveBeenCalledExactlyOnceWith('ticket_purchase_failed', {
      showId: 1,
      showName: 'Lost',
    })
  })

  it('refuses an incomplete purchase without calling the server', async () => {
    purchaseStore.setState({ ...COMPLETE, seat: null })
    const api = { buyTicket: vi.fn() }

    await expect(confirmPurchase(api, navigate)).resolves.toBe(INCOMPLETE)
    expect(api.buyTicket).not.toHaveBeenCalled()
  })
})
