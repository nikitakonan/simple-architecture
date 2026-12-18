/**
 * `Thu 17 Dec, 15:00`, in the user's time zone (or `timeZone`, for tests).
 */
export function formatShowtime(startsAt: string, timeZone?: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone,
  }).format(new Date(startsAt))
}
