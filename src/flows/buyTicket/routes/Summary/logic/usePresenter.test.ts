import { act } from '@testing-library/react'

import { purchaseStore } from '~/flows/buyTicket/stores/purchaseStore'
import { confirmPurchase } from './tasks/confirmPurchase'

import { usePresenter } from './usePresenter'

import { renderHookWithRouter } from '~/test/renderWithRouter'

vi.mock('./tasks/confirmPurchase')

function setup() {
  purchaseStore.setState({ show: { id: 1, name: 'Lost' } })
  return renderHookWithRouter(() => usePresenter(), '/buy/summary')
}

describe('Summary usePresenter', () => {
  it('describes the purchase', () => {
    const { result } = setup()
    expect(result.current.rows[0]).toEqual({
      label: 'Show',
      value: 'Lost',
      detail: null,
    })
  })

  it('confirms the purchase', async () => {
    vi.mocked(confirmPurchase).mockResolvedValue(null)
    const { result } = setup()

    await act(() => result.current.confirm())

    expect(confirmPurchase).toHaveBeenCalledOnce()
    expect(result.current.error).toBeNull()
  })

  it('shows the error when buying fails', async () => {
    vi.mocked(confirmPurchase).mockResolvedValue('Nope.')
    const { result } = setup()

    await act(() => result.current.confirm())

    expect(result.current).toMatchObject({
      error: 'Nope.',
      isSubmitting: false,
    })
  })
})
