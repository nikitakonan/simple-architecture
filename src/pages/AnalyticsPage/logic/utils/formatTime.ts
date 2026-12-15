const DATE_TIME = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})
const WITH_SECONDS = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

/** `14 Dec, 18:02`, or `14 Dec, 18:02:09` with `seconds`, in local time. */
export function formatTime(ms: number, { seconds = false } = {}): string {
  return (seconds ? WITH_SECONDS : DATE_TIME).format(ms)
}
