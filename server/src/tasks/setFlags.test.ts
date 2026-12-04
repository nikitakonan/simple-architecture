import { describe, expect, it } from 'vitest'

import { setFlags } from './setFlags'
import { fakeFlags } from './testing/fakeFlags'

describe('setFlags', () => {
  it('changes and creates flags and returns all of them', async () => {
    const store = fakeFlags({ a: false, b: true })

    const result = await setFlags(
      new Map([
        ['a', true],
        ['c', false],
      ]),
      store,
    )

    expect(result).toEqual({ flags: { a: true, b: true, c: false } })
  })
})
