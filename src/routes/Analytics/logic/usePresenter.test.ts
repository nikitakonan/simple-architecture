import { act, waitFor } from '@testing-library/react'

import { fetchAnalyticsUsers, fetchHistory } from '~/api/analytics'

import { usePresenter } from './usePresenter'

import { renderHookWithRouter } from '~/test/renderWithRouter'

vi.mock('~/api/analytics')

describe('Analytics usePresenter', () => {
  beforeEach(() => {
    vi.mocked(fetchAnalyticsUsers).mockResolvedValue({
      users: [],
      anonymous: { eventCount: 0, visitCount: 0, lastSeenAt: null },
    })
    vi.mocked(fetchHistory).mockResolvedValue({ events: [] })
  })

  it('loads the users, and no history until someone is picked', async () => {
    const { result } = renderHookWithRouter(() => usePresenter())

    await waitFor(() => expect(result.current.usersStatus).toBe('success'))
    expect(result.current.historyTitle).toBeNull()
    expect(fetchHistory).not.toHaveBeenCalled()
  })

  it('loads the history once when the same one is picked again', async () => {
    const { result } = renderHookWithRouter(() => usePresenter())

    act(() => result.current.select(null))
    await waitFor(() => expect(result.current.historyStatus).toBe('success'))
    act(() => result.current.select(null))

    expect(result.current.historyTitle).toBe('Anonymous users')
    expect(fetchHistory).toHaveBeenCalledOnce()
  })

  it('asks for the users and the history again on refresh', async () => {
    const { result } = renderHookWithRouter(() => usePresenter())
    act(() => result.current.select('ann@example.com'))
    await waitFor(() => expect(result.current.isRefreshing).toBe(false))

    act(() => result.current.refresh())

    await waitFor(() => expect(fetchHistory).toHaveBeenCalledTimes(2))
    expect(fetchAnalyticsUsers).toHaveBeenCalledTimes(2)
  })
})
