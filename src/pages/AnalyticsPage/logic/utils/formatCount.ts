/** `1 event`, `3 events`: a number with its word, plural when needed. */
export function formatCount(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`
}
