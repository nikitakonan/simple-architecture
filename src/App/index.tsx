import { usePresenter } from './logic/usePresenter'
import { Routes } from './Routes'

/** The app shell: checks the session and shows the route of the URL. */
export function App() {
  usePresenter()
  return <Routes />
}
