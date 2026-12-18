import { act, waitFor } from '@testing-library/react'

import { fetchSeats } from '~/flows/buyTicket/api/tickets'
import { purchaseStore } from '~/flows/buyTicket/stores/purchaseStore'

import { usePresenter } from './usePresenter'

import { renderHookWithRouter } from '~/test/renderWithRouter'

vi.mock('~/flows/buyTicket/api/tickets')

const seat = { id: 'B2', row: 'B', number: 2 }

describe('Seat usePresenter', () => {
  it('loads the seats for the time and chooses one', async () => {
    purchaseStore.setState({
      theater: { id: 2, name: 'Aurora', address: '1 Main St' },
      showtime: { id: 3, startsAt: '2026-12-17T15:00:00.000Z' },
    })
    vi.mocked(fetchSeats).mockResolvedValue({ items: [seat] })
    const { result, getPathname } = renderHookWithRouter(
      () => usePresenter(),
      '/buy/seat',
    )

    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(fetchSeats).toHaveBeenCalledWith(2, 3, expect.any(AbortSignal))
    expect(result.current.choices).toMatchObject([
      { label: 'B2', accessibleName: 'Row B, seat 2' },
    ])

    act(() => result.current.choose(0))

    expect(purchaseStore.getState().seat).toEqual(seat)
    expect(getPathname()).toBe('/buy/summary')
  })
})
