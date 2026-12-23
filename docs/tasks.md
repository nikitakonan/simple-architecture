# Tasks and utils

## Business logic lives in `logic/tasks/`

A **task** is one unit of business logic: what the app does, independent of
how it's shown or which framework runs it. "Log the user out", "count the
genres of these shows", "filter shows by genre", and "format a show for a card"
are tasks. If a presenter or hook does more than wire state to the view, the
"more" is probably a task.

Tasks are **framework-agnostic**: plain TypeScript functions.

- **A task is a function, and its name is a verb**: it says what it does
  (`logout`, `toggleFavorite`, `countGenres`, `formatShow`, `mapTvmazeShow`),
  not what it returns (`toShow`, `cachedSearch`). Selection rules that answer
  a yes/no question about state keep the `is` form (`isFavorite`).
- One task per file, named after the function: `logic/tasks/logout.ts` exports
  `logout`. The file may also export the types of the task's input, output,
  and dependencies.
- No React: a task never imports `react`, never calls hooks, and never touches
  component state. It takes values as arguments and returns a result (or a
  `Promise` of one).
- **Tasks use the stores directly**: a task that reads or changes shared state
  imports the store from `src/stores/` (`favoritesStore`, `sessionStore`) and
  calls `getState()` / `setState()` on it (see [model-layer.md](model-layer.md)).
  Stores are the app's database, and tasks are the only code that writes to
  them.
- No other direct I/O: a task never calls `fetch`, `localStorage`, `window`,
  or an `src/api/` function itself. It declares what it needs as an
  **abstraction** (a TypeScript type describing the dependency) and receives
  the concrete implementation as an argument. Changing the route works the
  same way: the task takes a `navigate: Navigate` argument (`~/utils/paths`)
  and the presenter passes in React Router's `useNavigate()`.
- It may import domain types with `import type` (for example `Show` from
  `src/api/types.ts`), the stores, and other tasks from the same `tasks/`
  folder or from `src/tasks/` (`toggleFavorite` calls `describeFavoriteChange`
  itself). Tasks may also call a lib's adapter, like `showToast` from
  `~/libs/toast/adapters` or `track` from `~/libs/analytics/adapters`.
- It never imports from the view, the presenter, local hooks, or CSS.

### Depending on abstractions

A task owns the interface of what it depends on; the presenter decides what
implements it. This keeps the task testable with plain fakes and lets the
implementation change (another API, a mock, storage) without touching the
business rule.

```ts
// src/routes/ProfileMenu/logic/tasks/logout.ts
export type AuthApi = {
  revokeSession: (token: string) => Promise<void>
}

export type TokenStore = {
  read: () => string | null
  clear: () => void
}

export type LogoutDeps = {
  auth: AuthApi
  tokens: TokenStore
}

export async function logout({ auth, tokens }: LogoutDeps): Promise<void> {
  const token = tokens.read()
  // Forget the token locally even if the server call fails.
  try {
    if (token) await auth.revokeSession(token)
  } finally {
    tokens.clear()
  }
}
```

The presenter wires the concrete implementations in and keeps the React side
(state, effects, handlers):

```ts
// src/routes/ProfileMenu/logic/usePresenter.ts
import { useState } from 'react'

import { authApi } from '~/api/auth'
import { tokenStore } from '~/api/tokenStore'

import { logout } from './tasks/logout'

export function usePresenter() {
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleLogout = async () => {
    setIsLoggingOut(true)
    await logout({ auth: authApi, tokens: tokenStore })
    setIsLoggingOut(false)
  }

  return { isLoggingOut, logout: handleLogout }
}
```

`authApi` and `tokenStore` only need to match the `AuthApi` and `TokenStore`
shapes; the task never imports them. Concrete implementations live in
`src/api/` (or another Model module), not in `tasks/`.

### Pure tasks

Many tasks have no dependencies at all; they take data and return data:

```ts
// src/routes/Home/logic/tasks/describeResults.ts
type ResultsInput = { total: number; filtered: number; genre: string | null }

/** "12 shows", or "4 Drama of 12 shows" when a genre is selected. */
export function describeResults({ total, filtered, genre }: ResultsInput) {
  const showsWord = total === 1 ? 'show' : 'shows'
  return genre
    ? `${filtered} ${genre} of ${total} ${showsWord}`
    : `${total} ${showsWord}`
}
```

### Shared tasks: `src/tasks/`

Reusable tasks are global: they live in `src/tasks/` and are imported as
`~/tasks/<name>`.

- A task in `logic/tasks/` is private to its component: only that
  component's presenter, local hooks, and other tasks in the same folder
  import it.
- When a second component, a shared hook in `src/hooks/`, or a shared task
  needs a task, move it to `src/tasks/`. Shared tasks follow the same rules:
  plain TypeScript, a verb for a name, stores imported, other dependencies
  passed in as arguments. Put unit tests beside the tasks they exercise.
- Shared tasks are imported by presenters, local hooks, shared hooks, and
  other tasks. Views, `ui/`, and `api/` never import them.

A task that only transforms data needs no dependencies at all. Home's
`normalizeShowsRequest` is a pure function, and the local hook `useShowsPage`
calls the API client with its result and keeps the React side (the
`AbortController`, the loading and error state, retries):

```ts
// src/routes/Home/logic/useShowsPage.ts (excerpt)
import { fetchShowsPage } from '~/api/shows'

import { normalizeShowsRequest } from './tasks/normalizeShowsRequest'

fetchShowsPage(normalizeShowsRequest({ query, genre, page }), signal)
```

Pass the API in when a task coordinates it with other work (an API call plus
a store update and a toast, as in `toggleFavorite`); don't wrap a single API
call in a task just to pass it through.

### Utils: `logic/utils/`

A **util** is a small helper function. Extract one when a function is
repeated, or when moving code out makes the caller easier to read. A util is
a technical helper (`formatDate`); a business rule is a task.

- **Usually one function per file**, named with a verb, in a file with the
  same name: `logic/utils/formatDate.ts` exports `formatDate`.
- **Closely related functions may share a file** named after what they work
  on: `logic/utils/currentTab.ts` exports `getCurrentTab` and
  `setCurrentTab`.
- **A util that belongs to another layer lives in that layer's folder**:
  `src/api/request.ts` holds the request helper that the API modules share.
- A util is plain TypeScript with no React; a helper that needs React is a
  hook.
- A util in `logic/utils/` is private to its component: only files in the
  same `logic/` folder import it. When a second component or a shared task or
  hook needs it, move it to `src/utils/` and import it as `~/utils/<name>`.
- Views and `ui/` don't import utils; the presenter returns values ready to
  render.
