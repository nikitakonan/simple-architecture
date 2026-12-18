import { purchaseStore } from '~/flows/buyTicket/stores/purchaseStore'

import { usePresenter } from './usePresenter'

import { renderHookWithRouter } from '~/test/renderWithRouter'

describe('Start usePresenter', () => {
  it('starts the purchase for the show handed over', () => {
    const { getPathname } = renderHookWithRouter(() => usePresenter(), {
      pathname: '/buy',
      state: { show: { id: 1, name: 'Lost' } },
    })

    expect(purchaseStore.getState().show).toEqual({ id: 1, name: 'Lost' })
    expect(getPathname()).toBe('/buy/theater')
  })
})
