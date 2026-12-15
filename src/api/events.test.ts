import { sendEvents } from './events'
import type { AnalyticsEvent } from './types'

const EVENT: AnalyticsEvent = {
  id: 'event',
  name: 'page_viewed',
  time: 1,
  visitorId: 'visitor',
  visitId: 'visit',
  context: {},
  props: {},
}
const URL = 'https://api.test/events'
const BODY = JSON.stringify({ events: [EVENT] })

describe('events API', () => {
  const sendBeacon = vi.fn()
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'https://api.test')
    vi.stubGlobal('fetch', fetchMock.mockReset())
    // jsdom has no sendBeacon.
    vi.stubGlobal('navigator', { sendBeacon: sendBeacon.mockReset() })
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('sends the events as a beacon', () => {
    sendBeacon.mockReturnValue(true)

    sendEvents([EVENT])

    expect(sendBeacon).toHaveBeenCalledExactlyOnceWith(URL, BODY)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('falls back to a keepalive request and ignores its failure', () => {
    sendBeacon.mockReturnValue(false)
    fetchMock.mockRejectedValue(new Error('offline'))

    sendEvents([EVENT])

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(URL, {
      method: 'POST',
      body: BODY,
      keepalive: true,
      credentials: 'include',
    })
  })
})
