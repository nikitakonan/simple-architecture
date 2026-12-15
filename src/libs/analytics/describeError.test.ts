import { describeError } from './describeError'

describe('describeError', () => {
  it('describes an error with its stack, cut to the limit', () => {
    const error = new TypeError('x is undefined')
    error.stack = 'TypeError: x is undefined\n    at Card (Card.tsx:1:1)'

    expect(describeError(error, 'error', 20)).toEqual({
      kind: 'error',
      message: 'TypeError: x is undefined',
      stack: 'TypeError: x is unde',
    })
  })

  it.each([
    ['text', 'text'],
    [42, '42'],
    [{ code: 'E1' }, '{"code":"E1"}'],
    [undefined, 'undefined'],
  ])('describes the thrown value %j', (thrown, message) => {
    expect(describeError(thrown, 'unhandled_rejection', 100)).toEqual({
      kind: 'unhandled_rejection',
      message,
      stack: '',
    })
  })

  it('describes an error object that is not an Error', () => {
    const error = { name: 'NotAllowedError', message: 'Denied' }

    expect(describeError(error, 'error', 100)).toEqual({
      kind: 'error',
      message: 'NotAllowedError: Denied',
      stack: '',
    })
  })

  it('survives a value that JSON cannot describe', () => {
    const loop: Record<string, unknown> = {}
    loop.self = loop

    expect(describeError(loop, 'error', 100).message).toBe('[object Object]')
  })
})
