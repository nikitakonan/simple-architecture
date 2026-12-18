import { act, waitFor } from '@testing-library/react'

import { fetchShowtimes } from '~/flows/buyTicket/api/tickets'
import { purchaseStore } from '~/flows/buyTicket/stores/purchaseStore'

import { usePresenter } from './usePresenter'

import { renderHookWithRouter } from '~/test/renderWithRouter'

vi.mock('~/flows/buyTicket/api/tickets')

const showtime = { id: 3, startsAt: '2026-12-17T15:00:00.000Z' }

describe('Showtime usePresenter', () => {
  it('loads the showtimes of the theater and chooses one', async () => {
    purchaseStore.setState({
      theater: { id: 2, name: 'Aurora', address: '1 Main St' },
    })
    vi.mocked(fetchShowtimes).mockResolvedValue({ items: [showtime] })
    const { result, getPathname } = renderHookWithRouter(
      () => usePresenter(),
      '/buy/showtime',
    )

    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(fetchShowtimes).toHaveBeenCalledWith(2, expect.any(AbortSignal))
    expect(result.current.theaterName).toBe('Aurora')

    act(() => result.current.choose(0))

    expect(purchaseStore.getState().showtime).toEqual(showtime)
    expect(getPathname()).toBe('/buy/seat')
  })
})
