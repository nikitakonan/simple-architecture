import { trackQueryInput } from './trackQueryInput'

import { track } from '~/libs/analytics/adapters'

describe('trackQueryInput', () => {
  it.each([
    ['the first key', { previous: '', settled: '', next: 'm' }],
    ['a key after a pause', { previous: 'mur', settled: 'mur', next: 'murd' }],
    ['a key after a space', { previous: ' ', settled: '', next: ' m' }],
  ])('records %s', (_, input) => {
    trackQueryInput(input)
    expect(track).toHaveBeenCalledExactlyOnceWith('search_input_started')
  })

  it('records emptying the field', () => {
    trackQueryInput({ previous: 'm', settled: 'murder', next: '' })
    expect(track).toHaveBeenCalledExactlyOnceWith('search_cleared')
  })

  it.each([
    ['the next keys', { previous: 'm', settled: '', next: 'mu' }],
    ['only a space', { previous: '', settled: '', next: ' ' }],
    ['a space at the end', { previous: 'mur', settled: 'mur', next: 'mur ' }],
  ])('ignores %s', (_, input) => {
    trackQueryInput(input)
    expect(track).not.toHaveBeenCalled()
  })
})
