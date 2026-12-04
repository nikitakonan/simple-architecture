import { fetchFlags } from './flags'

const FLAGS = { flags: { favorites: true } }

describe('flags API', () => {
  let fetchMock: ReturnType<typeof vi.fn>

  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'https://api.test')
    fetchMock = vi.fn().mockImplementation(async () => Response.json(FLAGS))
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('loads the flags with a signal', async () => {
    const { signal } = new AbortController()

    await expect(fetchFlags(signal)).resolves.toEqual(FLAGS)
    expect(fetchMock).toHaveBeenCalledWith('https://api.test/flags', {
      signal,
    })
  })
})
