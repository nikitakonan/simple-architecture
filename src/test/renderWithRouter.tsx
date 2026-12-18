import { render, renderHook } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router'

type Spot = { pathname: string }

/** Where the router starts: a path, or a path with the navigation's state. */
export type StartAt = string | { pathname: string; state: unknown }

/** Writes the router's current path into `spot`, for the test to read. */
function LocationSpy({ spot }: { spot: Spot }) {
  spot.pathname = useLocation().pathname
  return null
}

function TestRouter(props: { path: StartAt; spot: Spot; children: ReactNode }) {
  // Synchronous navigation, like the app's HashRouter (see main.tsx): a task
  // that navigates and resets a store commits both together.
  return (
    <MemoryRouter useTransitions={false} initialEntries={[props.path]}>
      {props.children}
      <LocationSpy spot={props.spot} />
    </MemoryRouter>
  )
}

function createWrapper(path: StartAt) {
  const spot: Spot = {
    pathname: typeof path === 'string' ? path : path.pathname,
  }
  const wrapper = ({ children }: { children: ReactNode }) => (
    <TestRouter path={path} spot={spot}>
      {children}
    </TestRouter>
  )
  return { wrapper, getPathname: () => spot.pathname }
}

/** `render` inside a router that starts at `path`; tells where it went. */
export function renderWithRouter(ui: ReactElement, path: StartAt = '/') {
  const { wrapper, getPathname } = createWrapper(path)
  return { ...render(ui, { wrapper }), getPathname }
}

/** `renderHook` inside a router that starts at `path`; tells where it went. */
export function renderHookWithRouter<Result>(
  hook: () => Result,
  path: StartAt = '/',
) {
  const { wrapper, getPathname } = createWrapper(path)
  return { ...renderHook(hook, { wrapper }), getPathname }
}
