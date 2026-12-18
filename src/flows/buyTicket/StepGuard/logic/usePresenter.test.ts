import { purchaseStore } from '~/flows/buyTicket/stores/purchaseStore'
import { sessionStore } from '~/stores/sessionStore'

import { usePresenter } from './usePresenter'

import { renderHookWithRouter } from '~/test/renderWithRouter'

const lost = { id: 1, name: 'Lost' }

describe('StepGuard usePresenter', () => {
  it('waits while the session is being checked', () => {
    purchaseStore.setState({ show: lost })

    const { result } = renderHookWithRouter(() => usePresenter(), '/buy/seat')

    expect(result.current).toEqual({ isWaiting: true, redirect: null })
  })

  it('checks the step of the path once the session is known', () => {
    purchaseStore.setState({ show: lost })
    sessionStore.setState({ status: 'ready', user: { email: 'a@b.co' } })

    const { result } = renderHookWithRouter(() => usePresenter(), '/buy/seat')

    expect(result.current).toEqual({
      isWaiting: false,
      redirect: { to: '/buy/theater' },
    })
  })
})
