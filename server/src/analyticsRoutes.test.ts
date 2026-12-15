import { describe, expect, it } from 'vitest'

import { fakeEvent } from './tasks/testing/fakeEvent'

import { setup } from './eventsRoutes.testUtils'

const batch = (...ids: string[]) =>
  JSON.stringify({ events: ids.map((id) => fakeEvent({ id })) })

/** A guest's two events, then one of Ann's, through `POST /events`. */
async function withEvents() {
  const api = setup()
  await api.send(batch('guest-1', 'guest-2'))
  await api.send(batch('ann-1'), { cookie: await api.logIn('ann@example.com') })
  // biome-ignore lint/suspicious/noExplicitAny: the bodies are checked by value
  const read = async (path: string): Promise<any> => {
    const response = await api.request(path)
    expect(response.headers.get('Cache-Control')).toBe('no-store')
    return response.json()
  }
  return { ...api, read }
}

const ids = (body: { events: { id: string }[] }) =>
  body.events.map((event) => event.id)

describe('/analytics', () => {
  it('lists the users with events and the guests as a group', async () => {
    const { read } = await withEvents()

    expect(await read('/analytics/users')).toEqual({
      users: [
        {
          email: 'ann@example.com',
          eventCount: 1,
          visitCount: 1,
          lastSeenAt: 5_000,
        },
      ],
      anonymous: { eventCount: 2, visitCount: 1, lastSeenAt: 5_000 },
    })
  })

  it('shows the history of one user', async () => {
    const { read } = await withEvents()

    const body = await read('/analytics/users/Ann%40example.com/events')

    expect(ids(body)).toEqual(['ann-1'])
    expect(body.events[0].userEmail).toBe('ann@example.com')
  })

  it('shows what was done without signing in, the newest first', async () => {
    const { read } = await withEvents()

    expect(ids(await read('/analytics/anonymous/events'))).toEqual([
      'guest-2',
      'guest-1',
    ])
  })
})
