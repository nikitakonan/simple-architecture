import { describe, expect, it } from 'vitest'

import { listFlags } from './listFlags'
import { fakeFlags } from './testing/fakeFlags'

describe('listFlags', () => {
  it('returns the flags sorted by name, with their version', async () => {
    const result = await listFlags(fakeFlags({ zeta: true, alpha: false }, 7))

    expect(result).toEqual({
      version: 7,
      body: { flags: { alpha: false, zeta: true } },
    })
    expect(Object.keys(result.body.flags)).toEqual(['alpha', 'zeta'])
  })

  it('returns an empty object without flags', async () => {
    await expect(listFlags(fakeFlags())).resolves.toEqual({
      version: 1,
      body: { flags: {} },
    })
  })
})
