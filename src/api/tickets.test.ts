import { fetchTickets } from './tickets'

const TICKETS = { items: [] }

describe('tickets API', () => {
  let fetchMock: ReturnType<typeof vi.fn>

  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'https://api.test')
    fetchMock = vi.fn().mockImplementation(async () => Response.json(TICKETS))
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it("loads the signed-in user's tickets with a signal", async () => {
    const { signal } = new AbortController()

    await expect(fetchTickets(signal)).resolves.toEqual(TICKETS)
    expect(fetchMock).toHaveBeenCalledWith('https://api.test/tickets', {
      credentials: 'include',
      signal,
    })
  })
})
