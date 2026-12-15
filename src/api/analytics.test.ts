import { fetchAnalyticsUsers, fetchHistory } from './analytics'

describe('analytics API', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'https://api.test')
    fetchMock.mockReset().mockImplementation(async () => Response.json({}))
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('loads the users with a signal', async () => {
    const { signal } = new AbortController()

    await fetchAnalyticsUsers(signal)

    expect(fetchMock).toHaveBeenCalledWith('https://api.test/analytics/users', {
      signal,
    })
  })

  it('loads the history of a user or of the guests', async () => {
    await fetchHistory('ann+tv@example.com')
    await fetchHistory(null)

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      'https://api.test/analytics/users/ann%2Btv%40example.com/events',
      'https://api.test/analytics/anonymous/events',
    ])
  })
})
