import { formatDuration } from './formatDuration'

it.each([
  [843, '843 ms'],
  [12_400, '12 s'],
  [200_000, '3 min 20 s'],
  [180_000, '3 min'],
  [3_900_000, '1 h 5 min'],
  [7_200_000, '2 h'],
])('formats %i ms as %s', (ms, text) => {
  expect(formatDuration(ms)).toBe(text)
})
