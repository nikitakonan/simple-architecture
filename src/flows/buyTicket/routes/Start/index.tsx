import { usePresenter } from './logic/usePresenter'

/**
 * The flow's own path, `/buy`: the way in. It renders nothing and moves on
 * to the first step at once.
 */
export function Start() {
  usePresenter()
  return null
}
