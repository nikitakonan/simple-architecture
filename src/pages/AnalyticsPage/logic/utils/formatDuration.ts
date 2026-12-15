const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE

/** `843 ms`, `12 s`, `3 min 20 s` or `1 h 5 min`: how long something took. */
export function formatDuration(ms: number): string {
  if (ms < SECOND) return `${Math.round(ms)} ms`
  if (ms < MINUTE) return `${Math.round(ms / SECOND)} s`
  if (ms < HOUR) {
    const minutes = Math.floor(ms / MINUTE)
    const seconds = Math.round((ms % MINUTE) / SECOND)
    return seconds > 0 && seconds < 60
      ? `${minutes} min ${seconds} s`
      : `${minutes} min`
  }
  const hours = Math.floor(ms / HOUR)
  const minutes = Math.round((ms % HOUR) / MINUTE)
  return minutes > 0 && minutes < 60
    ? `${hours} h ${minutes} min`
    : `${hours} h`
}
