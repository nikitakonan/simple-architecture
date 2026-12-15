import { sendEvents } from '~/api/events'
import { navigationStore } from '~/stores/navigationStore'
import { sessionStore } from '~/stores/sessionStore'

import { startAnalytics, trackPage } from '.'

vi.mock('~/api/events')
// The test setup mocks the adapter for everyone else.
vi.unmock('~/libs/analytics/adapters')

it('sends the page events with the context when the tab closes', () => {
  startAnalytics()
  trackPage('home')
  sessionStore.setState({ status: 'ready', user: { email: 'ann@mail.com' } })
  navigationStore.setState({ page: 'login' })
  trackPage('login')
  window.dispatchEvent(new Event('pagehide'))

  expect(sendEvents).toHaveBeenCalledOnce()
  const events = vi.mocked(sendEvents).mock.lastCall?.[0] ?? []
  expect(events).toMatchObject([
    {
      name: 'page_viewed',
      context: {
        page: 'home',
        isSignedIn: null,
        newShowCard: false,
        appVersion: 'dev',
      },
      props: { page: 'home', referrer: null },
    },
    { name: 'page_left', props: { page: 'home' } },
    {
      name: 'page_viewed',
      context: { page: 'login', isSignedIn: true },
      props: { page: 'login' },
    },
    { name: 'page_left', props: { page: 'login' } },
  ])
  // One visitor and one visit, and nothing that says who it is.
  expect(new Set(events.map(({ visitorId }) => visitorId)).size).toBe(1)
  expect(new Set(events.map(({ visitId }) => visitId)).size).toBe(1)
  expect(JSON.stringify(events)).not.toContain('ann@mail.com')
})

it('reports an error nobody caught', () => {
  startAnalytics()
  const error = new Error('boom')
  error.stack = 'Error: boom\n    at Card (Card.tsx:1:1)'

  window.dispatchEvent(new ErrorEvent('error', { error }))
  window.dispatchEvent(new Event('pagehide'))

  expect(vi.mocked(sendEvents).mock.lastCall?.[0]).toMatchObject([
    {
      name: 'exception_thrown',
      props: { kind: 'error', message: 'Error: boom', stack: error.stack },
    },
  ])
})
