/** The URL path of every route, by the name analytics knows the page by. */
export const PATHS = {
  home: '/',
  login: '/login',
  analytics: '/analytics',
  /** A flow: its steps are sub-paths, like `/buy/theater`. */
  buyTicket: '/buy',
  tickets: '/tickets',
} as const

/** The pages of the app: each one is a route in `App/Routes`. */
export type Page = keyof typeof PATHS

/**
 * Moves to another route. Tasks get it as an argument, like the API, so they
 * don't depend on the router: presenters pass in react-router's `navigate`.
 * `state` travels with the move without showing in the URL.
 */
export type Navigate = (
  to: string,
  options?: { replace?: boolean; state?: unknown },
) => void

const isOn = (pathname: string, path: string) =>
  pathname === path || (path !== '/' && pathname.startsWith(`${path}/`))

/** The page a path shows: an unknown path is sent to the home page. */
export function getPage(pathname: string): Page {
  const entry = Object.entries(PATHS).find(([, path]) => isOn(pathname, path))
  return entry ? (entry[0] as Page) : 'home'
}
