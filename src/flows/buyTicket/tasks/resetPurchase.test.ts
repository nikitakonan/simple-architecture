import { purchaseStore } from '~/flows/buyTicket/stores/purchaseStore'

import { resetPurchase } from './resetPurchase'

describe('resetPurchase', () => {
  it('empties the purchase and its saved copy', () => {
    purchaseStore.setState({ show: { id: 1, name: 'Lost' } })

    resetPurchase()

    expect(purchaseStore.getState().show).toBeNull()
    expect(localStorage.getItem('buyTicket.purchase')).toContain('"show":null')
  })
})
