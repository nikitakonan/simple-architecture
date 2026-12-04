import { describe, expect, it } from 'vitest'

import { parseFlagChanges } from './parseFlagChanges'

describe('parseFlagChanges', () => {
  it('reads every flag of the query', () => {
    expect(parseFlagChanges({ newSearch: 'true', dark_mode: 'false' })).toEqual(
      {
        ok: true,
        value: new Map([
          ['newSearch', true],
          ['dark_mode', false],
        ]),
      },
    )
  })

  it('needs at least one flag', () => {
    expect(parseFlagChanges({})).toEqual({
      ok: false,
      error: 'Pass at least one flag, like ?name=true.',
    })
  })

  it.each(['', '1', 'TRUE', 'yes'])('rejects the value %j', (value) => {
    expect(parseFlagChanges({ newSearch: value })).toEqual({
      ok: false,
      error: 'Flag "newSearch" must be true or false.',
    })
  })

  it.each(['1abc', 'a b', 'a.b', 'x'.repeat(65)])(
    'rejects the name %j',
    (name) => {
      expect(parseFlagChanges({ [name]: 'true' })).toEqual({
        ok: false,
        error: `"${name}" is not a valid flag name.`,
      })
    },
  )
})
