const DATE_TIME = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})
const CLOCK = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})
const SHORT_CLOCK = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
})
const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })

/** `14 Dec, 18:02`, in local time. */
export function formatTime(ms: number): string {
  return DATE_TIME.format(ms)
}

/** `18:02:09`, or `18:02` without `seconds`, in local time. */
export function formatClock(ms: number, { seconds = true } = {}): string {
  return (seconds ? CLOCK : SHORT_CLOCK).format(ms)
}

/** `14 Dec`, in local time. */
export function formatDay(ms: number): string {
  return DAY.format(ms)
}
