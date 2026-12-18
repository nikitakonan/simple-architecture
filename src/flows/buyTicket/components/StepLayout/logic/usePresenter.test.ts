import { act } from '@testing-library/react'

import { purchaseStore } from '~/flows/buyTicket/stores/purchaseStore'

import { usePresenter } from './usePresenter'

import { renderHookWithRouter } from '~/test/renderWithRouter'

function setup(step: 'theater' | 'seat') {
  purchaseStore.setState({ show: { id: 1, name: 'Lost' } })
  return renderHookWithRouter(
    () => usePresenter({ step, title: 'T', children: null }),
    `/buy/${step}`,
  )
}

describe('StepLayout usePresenter', () => {
  it('counts the step and goes back to the one before', () => {
    const { result } = setup('seat')

    expect(result.current).toMatchObject({
      showName: 'Lost',
      progress: 'Step 3 of 4',
      backTo: '/buy/showtime',
    })
  })

  it('goes back to the search from the first step', () => {
    expect(setup('theater').result.current.backTo).toBe('/')
  })

  it('cancels the purchase', () => {
    const { result, getPathname } = setup('seat')

    act(() => result.current.cancel())

    expect(purchaseStore.getState().show).toBeNull()
    expect(getPathname()).toBe('/')
  })
})
