import type { PurchaseState } from '~/flows/buyTicket/stores/types'

import { checkStepAccess } from './checkStepAccess'

const COMPLETE: PurchaseState = {
  show: { id: 1, name: 'Lost' },
  theater: { id: 2, name: 'Aurora', address: '1 Main St' },
  showtime: { id: 3, startsAt: '2026-12-17T15:00:00.000Z' },
  seat: { id: 'A1', row: 'A', number: 1 },
}

describe('checkStepAccess', () => {
  it('opens any step once the earlier choices are made', () => {
    expect(checkStepAccess('summary', COMPLETE, true)).toBeNull()
    expect(
      checkStepAccess('theater', { ...COMPLETE, theater: null }, true),
    ).toBeNull()
  })

  it('sends the user to the first step still to choose', () => {
    const purchase = { ...COMPLETE, theater: null, seat: null }

    expect(checkStepAccess('summary', purchase, true)).toEqual({
      to: '/buy/theater',
    })
    expect(
      checkStepAccess('summary', { ...COMPLETE, seat: null }, true),
    ).toEqual({ to: '/buy/seat' })
  })

  it('asks a guest to sign in and come back', () => {
    expect(checkStepAccess('seat', COMPLETE, false)).toEqual({
      to: '/login',
      state: { returnTo: '/buy/seat' },
    })
  })

  it('goes back to the search when there is no show', () => {
    expect(
      checkStepAccess('theater', { ...COMPLETE, show: null }, true),
    ).toEqual({ to: '/' })
  })
})
