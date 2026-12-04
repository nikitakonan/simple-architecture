import { describe, expect, it } from 'vitest'

import { flagsEtag, isNotModified } from './flagsEtag'

describe('flagsEtag', () => {
  it('quotes the version', () => {
    expect(flagsEtag(3)).toBe('"3"')
  })
})

describe('isNotModified', () => {
  it.each(['"3"', 'W/"3"', '"2", "3"', ' "1",W/"3" ', '*'])(
    'matches %j',
    (header) => {
      expect(isNotModified(header, '"3"')).toBe(true)
    },
  )

  it.each([undefined, '', '"2"', '3', '"33"'])(
    'does not match %j',
    (header) => {
      expect(isNotModified(header, '"3"')).toBe(false)
    },
  )
})
