import { describe, expect, it } from 'vitest'

import { parseId } from './parseId'

describe('parseId', () => {
  it('accepts a positive integer', () => {
    expect(parseId('12', 'Theater id')).toEqual({ ok: true, value: 12 })
  })

  it.each(['0', '-1', '1.5', 'abc', ''])('refuses %o', (value) => {
    expect(parseId(value, 'Theater id')).toEqual({
      ok: false,
      error: 'Theater id must be a positive integer.',
    })
  })
})
