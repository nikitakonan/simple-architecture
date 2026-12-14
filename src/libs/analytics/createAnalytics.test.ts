import { createAnalytics } from './createAnalytics'
import type { AnalyticsOptions } from './types'

const IDS = { visitorId: 'visitor', visitId: 'visit' }

function setup(options: Partial<AnalyticsOptions> = {}) {
  const send = vi.fn<AnalyticsOptions['send']>()
  let ids = 0
  const analytics = createAnalytics({
    send,
    getIds: () => IDS,
    newId: () => `id-${++ids}`,
    flushAfterMs: 1000,
    maxBatch: 3,
    ...options,
  })
  const sentNames = () =>
    send.mock.calls.map(([events]) => events.map(({ name }) => name))
  return { analytics, send, sentNames }
}

function setVisibility(state: DocumentVisibilityState) {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state)
  document.dispatchEvent(new Event('visibilitychange'))
}

describe('createAnalytics', () => {
  beforeEach(() => vi.useFakeTimers({ now: 5000 }))
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('sends the events of a short while together', () => {
    const { analytics, send, sentNames } = setup()

    analytics.track('opened')
    vi.advanceTimersByTime(999)
    analytics.track('closed')
    expect(send).not.toHaveBeenCalled()

    vi.advanceTimersByTime(1)
    expect(sentNames()).toEqual([['opened', 'closed']])
  })

  it('describes the event as it was when it happened', () => {
    let page = 'home'
    const { analytics, send } = setup({ getContext: () => ({ page }) })

    analytics.track('opened', { showId: 1 })
    page = 'login'
    analytics.flush()

    expect(send).toHaveBeenCalledExactlyOnceWith([
      {
        id: 'id-1',
        name: 'opened',
        time: 5000,
        ...IDS,
        context: { page: 'home' },
        props: { showId: 1 },
      },
    ])
  })

  it('sends a full batch right away, and only once', () => {
    const { analytics, sentNames } = setup()

    for (const name of ['a', 'b', 'c']) analytics.track(name)
    expect(sentNames()).toEqual([['a', 'b', 'c']])

    vi.advanceTimersByTime(1000)
    expect(sentNames()).toHaveLength(1)
  })

  it('sends what is waiting when the tab is hidden, onHide included', () => {
    const { analytics, sentNames } = setup({
      onHide: () => analytics.track('left'),
    })
    const stop = analytics.start()
    analytics.track('opened')

    setVisibility('hidden')
    expect(sentNames()).toEqual([['opened', 'left']])

    stop()
    setVisibility('hidden')
    window.dispatchEvent(new Event('pagehide'))
    expect(sentNames()).toHaveLength(1)
  })

  it('tells when the tab is visible again', () => {
    const onShow = vi.fn()
    const { analytics } = setup({ onShow })
    const stop = analytics.start()

    setVisibility('visible')
    stop()

    expect(onShow).toHaveBeenCalledOnce()
  })

  it('reports an error instead of throwing it', () => {
    const error = new Error('no network')
    const onError = vi.fn()
    const { analytics } = setup({
      onError,
      send: () => {
        throw error
      },
    })

    analytics.track('opened')
    analytics.flush()

    expect(onError).toHaveBeenCalledExactlyOnceWith(error)
  })
})
