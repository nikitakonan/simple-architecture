/** The part of the URL after `#`, without it: `analytics` for `/#analytics`. */
export function getLocationHash(): string {
  return window.location.hash.replace(/^#/, '')
}

/**
 * Changes the part after `#` without a new history entry, or removes it for
 * `null`. Unlike `location.hash = ''`, that leaves no lone `#` behind.
 */
export function setLocationHash(hash: string | null): void {
  const url = new URL(window.location.href)
  url.hash = hash ?? ''
  window.history.replaceState(window.history.state, '', url)
}
