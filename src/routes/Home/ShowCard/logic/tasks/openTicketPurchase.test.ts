import type { Show } from '~/api/types'

import { openTicketPurchase } from './openTicketPurchase'

describe('openTicketPurchase', () => {
  it('opens the flow with the show handed over', () => {
    const navigate = vi.fn()

    openTicketPurchase({ id: 1, name: 'Lost' } as Show, navigate)

    expect(navigate).toHaveBeenCalledExactlyOnceWith('/buy', {
      state: { show: { id: 1, name: 'Lost' } },
    })
  })
})
