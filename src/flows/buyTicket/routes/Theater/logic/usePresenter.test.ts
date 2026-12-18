import { act, waitFor } from '@testing-library/react'

import { fetchTheaters } from '~/flows/buyTicket/api/tickets'
import { purchaseStore } from '~/flows/buyTicket/stores/purchaseStore'

import { usePresenter } from './usePresenter'

import { renderHookWithRouter } from '~/test/renderWithRouter'

vi.mock('~/flows/buyTicket/api/tickets')

const aurora = { id: 1, name: 'Aurora', address: '1 Main St' }

describe('Theater usePresenter', () => {
  it('loads the theaters and chooses one', async () => {
    vi.mocked(fetchTheaters).mockResolvedValue({ items: [aurora] })
    const { result, getPathname } = renderHookWithRouter(
      () => usePresenter(),
      '/buy/theater',
    )

    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(result.current.choices).toMatchObject([{ label: 'Aurora' }])

    act(() => result.current.choose(0))

    expect(purchaseStore.getState().theater).toEqual(aurora)
    expect(getPathname()).toBe('/buy/showtime')
  })
})
