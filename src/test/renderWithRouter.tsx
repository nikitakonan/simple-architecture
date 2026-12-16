import { render, renderHook } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router'

type Spot = { pathname: string }

/** Writes the router's current path into `spot`, for the test to read. */
function LocationSpy({ spot }: { spot: Spot }) {
  spot.pathname = useLocation().pathname
  return null
}

function TestRouter(props: { path: string; spot: Spot; children: ReactNode }) {
  return (
    <MemoryRouter initialEntries={[props.path]}>
      {props.children}
      <LocationSpy spot={props.spot} />
    </MemoryRouter>
  )
}

function createWrapper(path: string) {
  const spot: Spot = { pathname: path }
  const wrapper = ({ children }: { children: ReactNode }) => (
    <TestRouter path={path} spot={spot}>
      {children}
    </TestRouter>
  )
  return { wrapper, getPathname: () => spot.pathname }
}

/** `render` inside a router that starts at `path`; tells where it went. */
export function renderWithRouter(ui: ReactElement, path = '/') {
  const { wrapper, getPathname } = createWrapper(path)
  return { ...render(ui, { wrapper }), getPathname }
}

/** `renderHook` inside a router that starts at `path`; tells where it went. */
export function renderHookWithRouter<Result>(hook: () => Result, path = '/') {
  const { wrapper, getPathname } = createWrapper(path)
  return { ...renderHook(hook, { wrapper }), getPathname }
}
