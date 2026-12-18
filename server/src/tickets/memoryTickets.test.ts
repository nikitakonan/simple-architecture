import { describe, expect, it } from 'vitest'

import { createMemoryTickets } from './memoryTickets'

import type { Ticket } from '../contract'

const ticket = (id: string) => ({ id }) as Ticket

describe('createMemoryTickets', () => {
  it('keeps a list per user, in the order bought', async () => {
    const db = createMemoryTickets()

    await db.forUser('ann@example.com').add(ticket('1'))
    await db.forUser('ann@example.com').add(ticket('2'))

    expect(await db.forUser('ann@example.com').list()).toEqual([
      ticket('1'),
      ticket('2'),
    ])
    expect(await db.forUser('bob@example.com').list()).toEqual([])
  })

  it('returns copies of the stored tickets', async () => {
    const db = createMemoryTickets()
    await db.forUser('ann@example.com').add(ticket('1'))

    const [first] = await db.forUser('ann@example.com').list()
    first.id = 'changed'

    expect(await db.forUser('ann@example.com').list()).toEqual([ticket('1')])
  })
})
