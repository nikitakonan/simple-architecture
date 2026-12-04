/** The ETag of a flags version: a strong one, like `"3"`. */
export function flagsEtag(version: number): string {
  return `"${version}"`
}

/**
 * Whether `If-None-Match` already names `etag`, so `304 Not Modified` will
 * do. It may hold a list (`"2", "3"`), weak tags (`W/"3"`) or `*`.
 */
export function isNotModified(
  ifNoneMatch: string | undefined,
  etag: string,
): boolean {
  if (!ifNoneMatch) return false
  if (ifNoneMatch.trim() === '*') return true
  return ifNoneMatch
    .split(',')
    .map((tag) => tag.trim().replace(/^W\//, ''))
    .includes(etag)
}
