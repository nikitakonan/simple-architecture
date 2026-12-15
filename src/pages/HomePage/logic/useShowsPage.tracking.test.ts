import { act, renderHook, waitFor } from '@testing-library/react'

import { fetchShowsPage } from '~/api/shows'
import type { ShowsPage } from '~/api/types'

import { useShowsPage } from './useShowsPage'

import { track } from '~/libs/analytics/adapters'

vi.mock('~/api/shows')

const PAGE = { totalCount: 5, items: [] } as unknown as ShowsPage

function setup() {
  return renderHook(
    ({ query, page }) =>
      useShowsPage({ query, genre: null, page }, 'suggestion'),
    { initialProps: { query: 'murder', page: 1 } },
  )
}

const performed = (query: string) => [
  'search_performed',
  {
    query,
    resultCount: 5,
    source: 'suggestion',
    durationMs: expect.any(Number),
  },
]

describe('useShowsPage tracking', () => {
  beforeEach(() => {
    vi.mocked(fetchShowsPage).mockReset().mockResolvedValue(PAGE)
  })

  it('records each search once, not its other pages', async () => {
    const { result, rerender } = setup()
    await waitFor(() => expect(result.current.status).toBe('success'))

    rerender({ query: 'murder', page: 2 })
    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('success'))
    rerender({ query: 'office', page: 1 })
    await waitFor(() => expect(track).toHaveBeenCalledTimes(2))

    expect(vi.mocked(track).mock.calls).toEqual([
      performed('murder'),
      performed('office'),
    ])
  })

  it('records a failure, the retry and then the search', async () => {
    vi.mocked(fetchShowsPage).mockRejectedValueOnce(new Error('Network down'))
    const { result } = setup()
    await waitFor(() => expect(result.current.status).toBe('error'))

    act(() => result.current.retry())
    await waitFor(() => expect(result.current.status).toBe('success'))

    expect(vi.mocked(track).mock.calls).toEqual([
      ['search_failed', { query: 'murder', error: 'Network down' }],
      ['search_retried', { query: 'murder' }],
      performed('murder'),
    ])
  })

  it('records nothing for a search that was replaced', async () => {
    const { rerender } = setup()
    rerender({ query: 'office', page: 1 })

    await waitFor(() => expect(track).toHaveBeenCalled())

    expect(vi.mocked(track).mock.calls).toEqual([performed('office')])
  })
})
