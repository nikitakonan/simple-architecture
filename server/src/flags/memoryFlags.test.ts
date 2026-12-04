import { describe, expect, it } from 'vitest'

import { createMemoryFlags } from './memoryFlags'

describe('createMemoryFlags', () => {
  it('starts from the initial flags and changes them', async () => {
    const flags = createMemoryFlags({ newSearch: false })

    await flags.set('newSearch', true)
    await flags.set('darkMode', false)

    expect(await flags.list()).toEqual(
      new Map([
        ['newSearch', true],
        ['darkMode', false],
      ]),
    )
  })

  it('returns copies, like a database would', async () => {
    const flags = createMemoryFlags({ newSearch: false })

    ;(await flags.list()).set('newSearch', true)

    expect((await flags.list()).get('newSearch')).toBe(false)
  })

  it('keeps every store separate', async () => {
    await createMemoryFlags().set('newSearch', true)

    expect((await createMemoryFlags().list()).size).toBe(0)
  })
})
