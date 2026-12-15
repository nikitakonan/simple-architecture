import { useEffect } from 'react'

import { followUrl } from '~/tasks/followUrl'

/** Switches the page when the `#` part of the URL changes. */
export function useFollowUrl(): void {
  useEffect(() => {
    window.addEventListener('hashchange', followUrl)
    return () => window.removeEventListener('hashchange', followUrl)
  }, [])
}
