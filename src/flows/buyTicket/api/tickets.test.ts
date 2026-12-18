import { buyTicket, fetchSeats, fetchShowtimes, fetchTheaters } from './tickets'

describe('tickets API', () => {
  let fetchMock: ReturnType<typeof vi.fn>

  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'https://api.test')
    fetchMock = vi.fn().mockImplementation(async () => Response.json({}))
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('loads theaters, showtimes and seats with a signal', async () => {
    const { signal } = new AbortController()

    await fetchTheaters(signal)
    await fetchShowtimes(2, signal)
    await fetchSeats(2, 3, signal)

    expect(fetchMock.mock.calls).toEqual([
      ['https://api.test/tickets/theaters', { signal }],
      ['https://api.test/tickets/theaters/2/showtimes', { signal }],
      ['https://api.test/tickets/theaters/2/showtimes/3/seats', { signal }],
    ])
  })

  it('buys a ticket with the session cookie', async () => {
    const order = { showId: 1, theaterId: 2, showtimeId: 3, seatId: 'A1' }

    await buyTicket(order)

    expect(fetchMock).toHaveBeenCalledWith('https://api.test/tickets', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    })
  })
})
