import type { ShowsPage } from '~/api/types'

import { loadShowsPage } from './loadShowsPage'

import { track } from '~/libs/analytics/adapters'

const PAGE = { totalCount: 5, items: [] } as unknown as ShowsPage
const REQUEST = { query: ' murder ', genre: null, page: 2 }

function deps(fetchShowsPage = vi.fn(async () => PAGE)) {
  return {
    api: { fetchShowsPage },
    source: 'typed' as const,
    tracked: { current: null as string | null },
  }
}

describe('loadShowsPage', () => {
  it('loads the normalized page and records the search once', async () => {
    const d = deps()
    const { signal } = new AbortController()

    await expect(loadShowsPage(REQUEST, d, signal)).resolves.toBe(PAGE)
    await loadShowsPage({ ...REQUEST, page: 3 }, d, signal)

    expect(d.api.fetchShowsPage).toHaveBeenCalledWith(
      { query: 'murder', genre: null, page: 2 },
      signal,
    )
    expect(track).toHaveBeenCalledExactlyOnceWith('search_performed', {
      query: ' murder ',
      resultCount: 5,
      source: 'typed',
      durationMs: expect.any(Number),
    })
    expect(d.tracked.current).toBe(' murder ')
  })

  it('records a failure and rethrows it', async () => {
    const d = deps(vi.fn().mockRejectedValue(new Error('Network down')))

    await expect(
      loadShowsPage(REQUEST, d, new AbortController().signal),
    ).rejects.toThrow('Network down')
    expect(track).toHaveBeenCalledExactlyOnceWith('search_failed', {
      query: ' murder ',
      error: 'Network down',
    })
  })

  it('records nothing for an aborted request', async () => {
    const controller = new AbortController()
    controller.abort()

    await loadShowsPage(REQUEST, deps(), controller.signal)

    expect(track).not.toHaveBeenCalled()
  })
})
