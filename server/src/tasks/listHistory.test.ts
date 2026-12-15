import { describe, expect, it } from 'vitest'

import { listHistory } from './listHistory'
import {
  fakeEventsStore,
  fakeRecordedEvent as recorded,
} from './testing/fakeRecordedEvent'

const ANN = 'ann@example.com'
const events = fakeEventsStore([
  recorded({ id: 'guest-1' }),
  recorded({ id: 'ann-1', userEmail: ANN }),
  recorded({ id: 'bob-1', userEmail: 'bob@example.com' }),
  recorded({ id: 'ann-2', userEmail: ANN }),
  recorded({ id: 'guest-2' }),
])

const ids = (history: { events: { id: string }[] }) =>
  history.events.map((event) => event.id)

describe('listHistory', () => {
  it('lists what one user did, the newest first', async () => {
    expect(ids(await listHistory(ANN, { events }))).toEqual(['ann-2', 'ann-1'])
  })

  it('lists what was done without signing in', async () => {
    expect(ids(await listHistory(null, { events }))).toEqual([
      'guest-2',
      'guest-1',
    ])
  })

  it('is empty for someone without events', async () => {
    const history = await listHistory('eve@example.com', { events })

    expect(history.events).toEqual([])
  })
})
