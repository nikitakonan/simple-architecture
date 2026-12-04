import { describe, expect, it } from 'vitest'

import { listFlags } from './listFlags'
import { fakeFlags } from './testing/fakeFlags'

describe('listFlags', () => {
  it('returns the flags as an object sorted by name', async () => {
    const flags = await listFlags(fakeFlags({ zeta: true, alpha: false }))

    expect(flags).toEqual({ flags: { alpha: false, zeta: true } })
    expect(Object.keys(flags.flags)).toEqual(['alpha', 'zeta'])
  })

  it('returns an empty object without flags', async () => {
    await expect(listFlags(fakeFlags())).resolves.toEqual({ flags: {} })
  })
})
