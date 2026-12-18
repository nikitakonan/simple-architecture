import { purchaseStore } from '~/flows/buyTicket/stores/purchaseStore'

import { cancelPurchase } from './cancelPurchase'

describe('cancelPurchase', () => {
  it('forgets the purchase and goes back to the search', () => {
    purchaseStore.setState({ show: { id: 1, name: 'Lost' } })
    const navigate = vi.fn()

    cancelPurchase(navigate)

    expect(purchaseStore.getState().show).toBeNull()
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/')
  })
})
