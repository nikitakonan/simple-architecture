import { decideFlowAccess } from './decideFlowAccess'

describe('decideFlowAccess', () => {
  it.each([
    [{ flagsReady: true, enabled: true }, 'open'],
    [{ flagsReady: false, enabled: true }, 'open'],
    [{ flagsReady: false, enabled: false }, 'waiting'],
    [{ flagsReady: true, enabled: false }, 'closed'],
  ] as const)('%o is %s', (input, access) => {
    expect(decideFlowAccess(input)).toBe(access)
  })
})
