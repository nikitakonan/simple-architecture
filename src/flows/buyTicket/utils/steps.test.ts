import { findStep, getStepPath } from './steps'

describe('steps', () => {
  it('builds the path of a step', () => {
    expect(getStepPath('seat')).toBe('/buy/seat')
  })

  it.each([
    ['/buy/showtime', 'showtime'],
    ['/buy/summary', 'summary'],
    ['/buy', null],
    ['/buy/nowhere', null],
  ])('finds the step of %s', (pathname, step) => {
    expect(findStep(pathname)).toBe(step)
  })
})
