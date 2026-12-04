import { describe, expect, it } from 'vitest'

import { createMemoryFlags } from './memoryFlags'

describe('createMemoryFlags', () => {
  it('starts from the initial flags at version 1', async () => {
    await expect(
      createMemoryFlags({ newSearch: false }).read(),
    ).resolves.toEqual({ version: 1, flags: new Map([['newSearch', false]]) })
  })

  it('changes flags and bumps the version on every change', async () => {
    const flags = createMemoryFlags({ newSearch: false })

    await flags.set('newSearch', true)
    await flags.set('darkMode', false)

    await expect(flags.read()).resolves.toEqual({
      version: 3,
      flags: new Map([
        ['newSearch', true],
        ['darkMode', false],
      ]),
    })
  })

  it('keeps the version when a flag is set to the value it has', async () => {
    const flags = createMemoryFlags({ newSearch: false })

    await flags.set('newSearch', false)

    expect((await flags.read()).version).toBe(1)
  })

  it('returns copies, like a database would', async () => {
    const flags = createMemoryFlags({ newSearch: false })

    ;(await flags.read()).flags.set('newSearch', true)

    expect((await flags.read()).flags.get('newSearch')).toBe(false)
  })

  it('keeps every store separate', async () => {
    await createMemoryFlags().set('newSearch', true)

    expect((await createMemoryFlags().read()).flags.size).toBe(0)
  })
})
