/** The URL path of every route, by the name analytics knows the page by. */
export const PATHS = {
  home: '/',
  login: '/login',
  analytics: '/analytics',
} as const

/** The pages of the app: each one is a route in `App/Routes`. */
export type Page = keyof typeof PATHS

/**
 * Moves to another route. Tasks get it as an argument, like the API, so they
 * don't depend on the router: presenters pass in react-router's `navigate`.
 */
export type Navigate = (to: string, options?: { replace?: boolean }) => void

/** The page a path shows: an unknown path is sent to the home page. */
export function getPage(pathname: string): Page {
  const entry = Object.entries(PATHS).find(([, path]) => path === pathname)
  return entry ? (entry[0] as Page) : 'home'
}
