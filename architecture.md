# Architecture

These rules describe how code in this app is organised. The goal is to keep the
UI separate from the logic, in the spirit of the **MVP (Model–View–Presenter)**
pattern, and to keep business rules separate from React:

| Layer         | Where it lives                    | Responsibility                                                 |
| ------------- | --------------------------------- | -------------------------------------------------------------- |
| **Model**     | `src/api/`, `src/hooks/`          | Talking to the API, data types, reusable non-UI hooks          |
| **Libs**      | `src/libs/<name>/`, `adapters/`   | Standalone modules (like npm packages) and their app adapters  |
| **Store**     | `src/stores/`                     | App-wide state as plain data (zustand): the client's database  |
| **Tasks**     | `logic/tasks/`, `src/tasks/`      | Business logic: verb-named functions that use stores, no React |
| **Utils**     | `logic/utils/`, `src/utils/`      | Small technical helper functions, no React                     |
| **Presenter** | `logic/usePresenter.ts` of a view | State, effects, event handlers; calls tasks and wires deps in  |
| **View**      | `index.tsx` of a component folder | Rendering only: takes data from the presenter or props         |

## 1. Folder layout

The tree shows what goes where, not every file. One component, Home, is
shown in full as the pattern for the others.

```
src/
├── api/              # Model: HTTP client and API types (no React)
├── hooks/            # React hooks used by more than one component
├── libs/             # standalone modules, like npm packages, each with adapters/
├── stores/           # App-wide state: zustand stores that hold data only
├── tasks/            # Business tasks used by more than one component or hook
├── utils/            # Utils used by more than one component (route paths)
├── ui/               # App-wide UI primitives that know nothing about the domain
├── components/       # Domain components shared by routes (none yet)
├── flows/            # Multi-step processes, each a small app with its own routes (below)
├── routes/           # Route components, one per path; App/Routes maps paths to them
│   └── Home/
│       ├── index.tsx                 # the component itself (the view)
│       ├── Home.module.css
│       ├── Home.test.tsx
│       ├── logic/                    # everything that isn't rendering
│       │   ├── usePresenter.ts
│       │   ├── usePresenter.test.ts
│       │   ├── useShowsPage.ts       # a local hook, used only by this presenter
│       │   ├── tasks/                # business logic: plain TS, no React
│       │   │   ├── getHomeView.ts
│       │   │   └── getHomeView.test.ts
│       │   └── utils/                # small helper functions (if needed)
│       ├── ShowCard/                 # a child used only by Home: same layout
│       └── components/               # children reused inside Home's subtree
├── test/setup.ts     # jest-dom matchers, cleanup, store resets, analytics mock
├── index.css         # global resets and CSS variables only
└── main.tsx
```

### Flows: `src/flows/`

A **flow** is a process of several screens that belong together, like
buying a ticket (theater → showtime → seat → summary). It works like a
micro-frontend: one folder, `src/flows/<flowName>/`, holds everything the
process needs, and the rest of the app sees only its entry point.

```
src/flows/buyTicket/
├── index.tsx           # BuyTicketFlow: the entry, which maps its own steps
├── BuyTicketFlow.test.tsx
├── types.ts            # BuyTicketStart (what it is opened with) and its own types
├── logic/              # the entry's presenter (is the flow open?) and tasks
├── StepGuard/          # a child of the entry: who may open which step
├── routes/             # one route component per step, same rules as src/routes
│   ├── Start/          # the flow's own path: takes the hand-off, opens step 1
│   ├── Theater/  Showtime/  Seat/  Summary/
├── components/         # components shared by the steps (StepLayout, OptionList)
├── api/  stores/  hooks/  tasks/  utils/   # the flow's own, like those in src/
```

- **Inside, a flow is laid out like `src/`.** It may have any of `routes/`,
  `components/`, `api/`, `stores/`, `hooks/`, `tasks/` and `utils/`, and
  every rule of this document applies to them as it does in `src/`. Code that
  only this flow uses lives in the flow, not in `src/`. A flow imports its
  own folders as `~/flows/<flowName>/...` and still uses `src/` (`~/api/request`,
  `~/hooks/useRequest`, `~/ui/...`, libs).
- **Outside, only the entry exists.** `~/flows/<flowName>` (its `index.tsx`)
  exports the flow's component and the type it is opened with, nothing else.
  No other code imports a flow's files, and flows don't import each other.
- **It is mounted with one route.** `App/Routes` has
  `<Route path={`${PATHS.buyTicket}/*`} element={<BuyTicketFlow />} />`, and
  the flow maps its own sub-paths with `<Routes>` in its `index.tsx`.
  Adding, removing or reordering a step never touches the app.
- **It is opened by navigation.** The app goes to the flow's path and hands
  over what it needs in the navigation's state:
  `navigate(PATHS.buyTicket, { state: { show } satisfies BuyTicketStart })`.
  The flow's `Start` route reads it, prepares the flow's store, and moves to
  the first step.
- **It owns its state.** The flow's store (`stores/purchaseStore.ts`) holds
  the choices made so far. It may keep them in localStorage (zustand's
  `persist`), so a reload continues where it stopped. The flow empties it
  when it ends or is cancelled.
- **It guards its steps.** A layout route (`StepGuard`) decides whether a
  step may open (signed in, earlier choices made) and redirects otherwise,
  so each step can assume what came before it.
- **When it ends, it leaves.** The last task navigates out of the flow (to
  `PATHS.tickets`) with `replace`, so Back doesn't return to a finished step.

## 2. Every component lives in its own folder

Two rules apply to **every** component, with no exceptions for small or
single-use ones:

1. **One component per file.** A file defines exactly one React component, and
   that file is always the `index.tsx` of the component's folder. There are no
   flat component files like `Home/Header.tsx`, and no second "helper"
   component declared next to the main one in the same file. If you need
   another component, give it its own folder.
2. **Every component has its own folder.** This holds for single-use children
   that live directly in the parent's folder (section 3), not only for
   components in `components/`, `src/components/`, or `src/ui/`. If the
   component has logic, it goes in a `logic/` folder inside the component's
   folder; a component without logic has no `logic/` folder (see section 4).

A component folder is named after the component (PascalCase) and contains:

| File / folder                | Required | Purpose                                                      |
| ---------------------------- | -------- | ------------------------------------------------------------ |
| `index.tsx`                  | yes      | The component itself (the view) and the folder's entry point |
| `Component.module.css`       | yes\*    | The component's styles (CSS Modules only)                    |
| `Component.test.tsx`         | yes      | Tests for the rendered view                                  |
| `logic/usePresenter.ts`      | if logic | The presenter: state, effects, handlers                      |
| `logic/usePresenter.test.ts` | if logic | Tests for the presenter, with `renderHook`                   |
| `logic/useSomething.ts`      | optional | Local hooks the presenter is split into (see section 5)      |
| `logic/tasks/someTask.ts`    | optional | Business tasks the presenter calls (see section 6)           |
| `logic/utils/someUtil.ts`    | optional | Small helper functions (see section 6)                       |
| `Child/`                     | optional | Child components that are used once (see section 3)          |
| `components/`                | optional | Child components that are reused in this subtree             |

\* You can skip the CSS module only if the component renders no elements of its
own, for example a component that only composes other components.

The component is written directly in `index.tsx`; there is no separate
`Component.tsx` file and no re-export file. `index.tsx` exports only the public
component (and its props type if other code needs it).

Code outside the folder **always imports the folder itself**, which resolves to
`index.tsx`. It never imports the other files inside it, `logic/` included:

```ts
// ✅ good
import { Home } from '~/routes/Home'
import { Chip } from '~/ui/Chip'

// ❌ bad: reaches into another component's internals
import { usePresenter } from '~/routes/Home/logic/usePresenter'
import { describeResults } from '~/routes/Home/logic/tasks/describeResults'
import styles from '~/ui/Chip/Chip.module.css'
```

Use named exports only; don't use default exports.

Import paths: anything under `src/` that is outside the current component folder
is imported through the `~/` alias (`~/ui/Chip`, `~/tasks/isFavorite`,
`~/api/types`), never with `../`. Relative paths are only for files inside the
same component folder (`./logic/usePresenter`, `./ShowCard`). The alias maps
`~/*` to `src/*` in `tsconfig.app.json` (`paths`) and `vite.config.ts`
(`resolve.alias`), so Vite, Vitest (including `vi.mock('~/...')`), and `tsc`
all resolve it.

## 3. Where a child component goes

Answer these questions in order:

1. **Is it used across the whole app (by more than one page or feature)?**
   Put it in a root folder:
   - `src/ui/` holds generic primitives with no domain knowledge: `Button`,
     `Chip`, `Spinner`, `Input`. They take only plain props such as `label`,
     `onClick`, and `selected`, and never import from `api/` or use domain types
     like `Show`.
   - `src/components/` holds shared components that know about the domain,
     like a `ShowCard` if several routes showed it. There are none yet.
2. **Is it reused inside one parent's subtree (rendered from two or more places
   in it)?** Put it in that parent's `components/` folder, as a full component
   folder: `Home/components/Pagination/`.
3. **Is it used only once, by one parent?** Put it in its own component folder
   directly inside the parent's folder: `Home/Header/`, with `index.tsx`,
   `Header.module.css`, `Header.test.tsx`, and a `logic/` folder if it has
   logic. It isn't exported from the parent's `index.tsx`; it's an
   implementation detail.

"Used once" means a single place in the JSX. A component rendered inside one
`.map()` is still used once.

A single-use child is a full component folder like any other (section 2). If
it needs its own state or effects, add `logic/usePresenter.ts` to its folder.
A folder holds only one `logic/usePresenter.ts`, so giving every component a
folder keeps the rule "one presenter per view".

### Moving a component when its usage changes

- A single-use child starts being used in a second place in the subtree → move
  its folder into the parent's `components/`.
- A component in `Route/components/` is needed by another route → move it to
  `src/components/` (or to `src/ui/` if it has no domain knowledge).
- Never import from another component's `components/` folder. If you need
  something from there, move it up.

A component's `logic/` folder always moves with it.

## 4. Logic lives in `logic/`

The view (`index.tsx`) only renders. It:

- calls **one** hook, `usePresenter()` (or `usePresenter(props)` when the
  presenter needs the props), imported from `./logic/usePresenter`, and
  nothing else (`useState`, `useEffect`, and data hooks go in the presenter),
  or no hook at all if it has no logic;
- maps the presenter's values to JSX and connects event handlers;
- doesn't compute derived data (filtering, slicing, counting); the presenter
  returns it ready to render;
- never imports anything else from `logic/` (local hooks, tasks, utils).

The presenter (`logic/usePresenter.ts`):

- holds the state, effects, and event handlers;
- composes hooks: shared ones from `src/hooks/` (like `useDebounce`) and local
  ones from its own `logic/` folder (like `useSearchParam`);
- delegates business rules to **tasks** (section 6) and passes them their
  dependencies; it doesn't implement business rules inline;
- reaches `src/api/` only through hooks or by handing an API module to a task;
  it never calls `fetch` directly;
- returns a plain object with everything the view needs, already derived;
- never returns JSX and never imports CSS.

A `logic/` folder is optional. Components without logic (most `ui/`
primitives, many single-use children) don't have one; they just render their
props. Add `logic/usePresenter.ts` as soon as a component needs state,
effects, or derived data. When the presenter needs the component's props,
declare the props type in `logic/usePresenter.ts` and call
`usePresenter(props)` from the view.

### Example: Home

```ts
// src/routes/Home/logic/usePresenter.ts (simplified)
import { useDebounce } from '~/hooks/useDebounce'

import { describeResults } from './tasks/describeResults'
import { useBrowseState } from './useBrowseState'
import { useSearchParam } from './useSearchParam'
import { useShowsPage } from './useShowsPage'

export function usePresenter() {
  const [query, setQuery] = useSearchParam('q') // local: syncs with ?q= in the URL
  const debouncedQuery = useDebounce(query, 400) // shared

  // local: the selected genre and page; both reset when the query changes
  const { genre, page, selectGenre, setPage } = useBrowseState(debouncedQuery)

  // local: loads one page from the API server, which filters and paginates
  const { data, status, retry } = useShowsPage({
    query: debouncedQuery,
    genre,
    page,
  })

  return {
    query,
    changeQuery: setQuery,
    genres: data?.genres ?? [],
    selectedGenre: genre,
    selectGenre,
    // task: "4 Drama of 12 shows"
    resultsLabel: describeResults({
      total: data?.totalCount ?? 0,
      filtered: data?.matchCount ?? 0,
      genre: data?.genre ?? null,
    }),
    visibleShows: data?.items ?? [],
    page,
    pageCount: data?.pageCount ?? 1,
    setPage,
    status,
    retry,
  }
}
```

The presenter reads like a summary of the page's behaviour: each step is a
small hook in `logic/` or in `src/hooks/`, and the rules behind each step are
tasks in `logic/tasks/`. A local hook keeps the React state:

```ts
// src/routes/Home/logic/useBrowseState.ts
import { useCallback, useState } from 'react'

export function useBrowseState(query: string) {
  const [genre, setGenre] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [prevQuery, setPrevQuery] = useState(query)

  // A new search starts again from all genres and the first page.
  if (query !== prevQuery) {
    setPrevQuery(query)
    setGenre(null)
    setPage(1)
  }

  const selectGenre = useCallback((next: string | null) => {
    setGenre(next)
    setPage(1)
  }, [])

  return { genre, page, selectGenre, setPage }
}
```

```tsx
// src/routes/Home/index.tsx
import { Chip } from '~/ui/Chip'
import { Spinner } from '~/ui/Spinner'

import { Pagination } from './components/Pagination'
import { ErrorState } from './ErrorState'
import { Header } from './Header'
import { usePresenter } from './logic/usePresenter'
import { ShowCard } from './ShowCard'

import styles from './Home.module.css'

export function Home() {
  const {
    query,
    changeQuery,
    genres,
    selectedGenre,
    selectGenre,
    visibleShows,
    page,
    pageCount,
    setPage,
    status,
    error,
  } = usePresenter()

  return (
    <main className={styles.page}>
      <Header query={query} onQueryChange={changeQuery} />

      {status === 'loading' && <Spinner />}
      {status === 'error' && <ErrorState message={error} />}

      {status === 'success' && (
        <>
          <div className={styles.genres}>
            <Chip
              label="All"
              selected={selectedGenre === null}
              onClick={() => selectGenre(null)}
            />
            {genres.map((genre) => (
              <Chip
                key={genre.name}
                label={genre.name}
                selected={genre.name === selectedGenre}
                onClick={() => selectGenre(genre.name)}
              />
            ))}
          </div>

          <Pagination page={page} pageCount={pageCount} onChange={setPage} />
          <ul className={styles.list}>
            {visibleShows.map((show) => (
              <ShowCard key={show.id} show={show} />
            ))}
          </ul>
          <Pagination page={page} pageCount={pageCount} onChange={setPage} />
        </>
      )}
    </main>
  )
}
```

Notes on this example:

- `Header`, `ShowCard` and `ErrorState` are each used in one place → their
  own folders directly in `Home/` (`Home/Header/`,
  `Home/ShowCard/`, `Home/ErrorState/`).
- `Pagination` is rendered twice (above and below the list) → it goes in
  `Home/components/Pagination/`.
- `Chip` and `Spinner` are generic → `src/ui/`.
- The view imports only `./logic/usePresenter` from `logic/`.

### Example: a single-use child without logic

```tsx
// src/routes/Home/Header/index.tsx
import styles from './Header.module.css'

type HeaderProps = {
  query: string
  onQueryChange: (value: string) => void
}

export function Header({ query, onQueryChange }: HeaderProps) {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>TV Shows Explorer</h1>
      <input
        className={styles.search}
        type="search"
        aria-label="Search shows"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
    </header>
  )
}
```

`Header` has no state or derived data, so its folder has no `logic/`. It is
still a folder (`Home/Header/`), not a flat `Home/Header.tsx`.

### Example: a UI primitive

```tsx
// src/ui/Chip/index.tsx
import styles from './Chip.module.css'

export type ChipProps = {
  label: string
  selected?: boolean
  onClick: () => void
}

export function Chip({ label, selected = false, onClick }: ChipProps) {
  return (
    <button
      type="button"
      className={selected ? `${styles.chip} ${styles.selected}` : styles.chip}
      aria-pressed={selected}
      onClick={onClick}
    >
      {label}
    </button>
  )
}
```

## 5. At most 120 lines per file

No file may be longer than **120 lines**, counted as formatted by Biome and
including imports. This applies to every source file: components, presenters,
hooks, tasks, API modules, CSS modules, and tests. When a file grows past the
limit, split it:

| What is too long        | How to split it                                                          |
| ----------------------- | ------------------------------------------------------------------------ |
| A view (`index.tsx`)    | Extract child components and place them by the rules in section 3        |
| `logic/usePresenter.ts` | Extract local hooks into `logic/` and business rules into `logic/tasks/` |
| A local or shared hook  | Extract smaller hooks, or move the rules it applies into tasks           |
| A task                  | Split it into smaller tasks in the same `tasks/` folder and compose them |
| A CSS module            | Usually means the component needs children; their styles move with them  |
| A test file             | Test extracted hooks, tasks, and children in their own test files        |
| An `api/` module        | One file per resource (`shows.ts`, `people.ts`), types in `types.ts`     |

### Local hooks

A presenter can import:

- **Local hooks from its own `logic/` folder**: `Home/logic/useSearchParam.ts`,
  `Home/logic/useShowsPage.ts`, `ShowCard/logic/useFavoriteStatus.ts`.
  Use these for React logic that belongs to this component only, including
  reading a store.
- **Shared hooks from `src/hooks/`**: `useDebounce`, `useRequest` (loads data
  with an `AbortController`: the app's own small `useQuery`). Use these for
  React logic that more than one component needs.

Rules for local hooks:

- Each local hook is one file in `logic/` named after the hook
  (`useBrowseState.ts`), with its own `useBrowseState.test.ts` when it has
  logic worth testing.
- Only the presenter of the same `logic/` folder (or another local hook in it)
  imports a local hook. The view never calls them, and other folders never
  import them.
- A local hook holds React state and effects. When it starts applying a
  business rule (counting, filtering, validating, deciding), move that rule
  into a task.
- When a second component needs a local hook, move it to `src/hooks/`.

## 6. Business logic lives in `logic/tasks/`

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
  calls `getState()` / `setState()` on it (section 7). Stores are the app's
  database, and tasks are the only code that writes to them.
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
  passed in as arguments, a test next to each one.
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

## 7. Model layer: `api/` and `hooks/`

- `src/api/` holds plain TypeScript with no React: request functions, response
  types, and other concrete implementations that tasks depend on. Every
  request function accepts an `AbortSignal` so callers can cancel it.

  ```ts
  // src/api/shows.ts (simplified)
  import type { ShowsPage, ShowsPageRequest } from './types'

  export async function fetchShowsPage(
    { query, genre, page }: ShowsPageRequest,
    signal?: AbortSignal,
  ): Promise<ShowsPage> {
    const params = new URLSearchParams({ q: query, page: String(page) })
    if (genre) params.set('genre', genre)
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/shows?${params}`,
      { signal },
    )
    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`)
    }
    return response.json()
  }
  ```

- `src/hooks/` holds reusable hooks that aren't tied to one view, like
  `useDebounce`. A hook used by one component lives in that component's
  `logic/` folder instead (`Home/logic/useShowsPage.ts` calls the
  API client and keeps the `AbortController` and the loading, error, and
  success states). Presenters use these hooks; views
  never import them. A shared hook
  may call tasks from `src/tasks/`, but never tasks from a component's
  `logic/tasks/`.

### Stores: `src/stores/`

State that several components share (the favorites, the session) lives in
[zustand](https://zustand.docs.pmnd.rs/) stores. A store is the client's
**database**: it holds data and nothing else.

- A store is a module-level singleton made with `createStore` from
  `zustand/vanilla`. It has no actions, no React, and no app imports except
  types from `api/types`.
- Its data shape is in `stores/types.ts`.
- **All logic is in tasks, and tasks use the store directly.** A task imports
  the store module and reads and writes it with `getState()` and
  `setState(patch)`; only the API is passed in. Its test uses the real store,
  which `src/test/setup.ts` empties after each test:

  ```ts
  // src/tasks/toggleFavorite.ts (excerpt)
  import { favoritesStore } from '~/stores/favoritesStore'

  export async function toggleFavorite(show: Show, api: FavoritesApi) {
    const state = favoritesStore.getState()
    if (isSavingFavorite(state, show.id)) return
    // ...
    showToast(describeFavoriteChange({ name: show.name, favorite }))
  }
  ```

- **Reading** goes through a local hook of the component that needs the data,
  shaped for that component: `Favorites/logic/useFavorites()` returns the list,
  `ShowCard/logic/useFavoriteStatus(id)` returns one card's two booleans. The
  presenter depends on that hook, not on the store, and each hook reads only
  what its component shows, with `useStore`, so it re-renders only when that
  changes. A hook moves to `src/hooks/` only when a second component needs it.
- **Writing** is a call to a task. A handler calls it with the real API
  passed in; a hook isn't needed just to return a function that calls a task.
  ShowCard's and Favorites' presenters both call `toggleFavorite` this way.
  A hook is used only when writing needs React, like
  `Home/logic/useLoadFavorites()`, which loads the list in an effect when
  the page mounts. Presenter tests replace the task with
  `vi.mock('~/tasks/toggleFavorite')`:

  ```ts
  // src/routes/Home/ShowCard/logic/usePresenter.ts (excerpt)
  toggleFavorite: () => void toggleFavorite(show, favoritesApi),
  ```

- Such a hook holds no rules of its own: anything beyond passing dependencies
  in is a task.
- A selector returns a primitive or a stored value, never a new object or
  array, or the component re-renders forever. Selection rules are tasks too:
  `useStore(favoritesStore, (state) => isFavorite(state, showId))`.
- Local UI state (an open panel, a selected genre) stays in `useState` in its
  presenter. Move it into a store only when another component needs it.
- `src/test/setup.ts` resets every store after each test.

### Libs: `src/libs/`

A lib is a module that could be an npm package written by you or your team:
it solves one general problem (feature flags) and knows nothing about this
app. It can hold functions, hooks, constants and types. Each lib is a
folder, `src/libs/<name>/`, in two parts:

```
src/libs/featureFlags/
├── README.md            # what the lib does and its public API
├── index.ts             # the lib's public API (the "npm package" entry)
├── createFeatureFlagsClient.ts, startPolling.ts, useFlag.ts, ...
└── adapters/
    └── index.ts         # the adapter: the only part the app imports
```

- **The core** (everything outside `adapters/`) is standalone. It imports
  only its own files and npm packages (`react`, `zustand`), never the app
  (`~/...`, `../`). What it needs from the app, like how to load the flags,
  it gets as options. The rules for components, presenters and tasks don't
  apply inside it: it is a black box with its own structure. Files still
  stay within 120 lines, and every file with logic has a test next to it.
- **The adapter** (`adapters/`) is where this app meets the lib. It is the
  only part allowed to import both the app (`~/api/flags`) and the lib's
  `index.ts` (`../index`). It creates the lib's instance with the app's
  dependencies and exports the app's own interface:

  ```ts
  // src/libs/featureFlags/adapters/index.ts (excerpt)
  const client = createFeatureFlagsClient({
    load: async (signal) => (await fetchFlags(signal)).flags,
  })

  export function useFlag(name: string): boolean {
    return useClientFlag(client, name)
  }
  ```

- **The app imports only the adapter** (`~/libs/featureFlags/adapters`,
  `~/libs/toast/adapters`),
  never the core. Replacing the lib (with a vendor SDK, say) or changing its
  API then touches one file, and tests mock one module.
- Hooks in the core are plain exported functions that take what they work
  on, like `useFlag(client, name)`, the way zustand's
  `useStore(store, selector)` does: Biome refuses hooks made inside a
  factory. The adapter binds them to its instance (`useFlag(name)`).

The libs today:

- `libs/featureFlags`: reads the flags an admin sets on the server and polls
  for changes (below).
- `libs/toast`: one short message at a time that hides itself. Tasks call
  `showToast(text)`, Home's presenter reads `useToast()` and renders
  `~/ui/Toast`; the lib holds the state and the timer, `ui/` the look.
- `libs/analytics`: sends analytics events in batches with
  `navigator.sendBeacon`, tracks pages and reports uncaught errors (below).

Feature flags are created and switched by an admin on the API server
(`GET /flags/set?<name>=true|false` in the browser); the app only consumes
them. The App presenter starts the polling (`useFeatureFlagsPolling()`),
hooks and presenters read a flag with `useFlag('name')`, and a task outside
React calls `isFlagEnabled('name')`. A flag the server doesn't have is off,
unless the adapter gives it a `fallback` value.

Analytics events are recorded with `track(name, props)` from
`~/libs/analytics/adapters`:

- **Every event is typed** in `libs/analytics/adapters/events.ts`: add a new
  event there first, so a wrong name or detail fails the type check. A name
  says what happened, in the past tense (`favorite_added`, not
  `star_clicked`); `undefined` means the event has no details.
- **Track the outcome where it is known**, like any other rule: in the task
  (`toggleFavorite` tracks `favorite_added` after the server agrees), or in
  the presenter or local hook for UI-only actions (the favorites panel).
  Decisions about what counts are tasks (`trackGenreChange` skips a click
  that changes nothing).
- **Never track who the user is**: no email or other personal data. The
  context (page, signed-in or not, flags, build) is added by the adapter.
- `main.tsx` calls `startAnalytics()` once, before rendering; the App
  presenter reports the page of the current route with
  `useTrackPage(getPage(pathname))`.

## 8. Dependency rules

Imports may only point "down" this list:

```
routes  →  components  →  ui
  │           │
  └─────┬─────┘
        ▼
  logic/usePresenter  →  logic/use*  →  logic/tasks  →  src/tasks
        │                    │               │
        └────────┬───────────┘               │ (import type only)
                 ▼                           ▼
               hooks  →  api  ─────────►  api/types
                 │                           ▲
                 └──►  stores  ──────────────┘
                         ▲
        tasks ───────────┘ (tasks use the stores directly)

  logic/use*          →  api, stores   (local hooks, like shared ones)
```

- `ui/` imports nothing from `api/`, `hooks/`, `tasks/`, `components/`, or
  `routes/`.
- `components/` never imports from `routes/`.
- `api/` imports nothing from React or from the rest of the app.
- `stores/` imports only `zustand/vanilla` and types from `api/types`. Tasks
  import a store to read and write it; hooks (shared or local) import a store
  only to read it with `useStore`.
- Shared hooks (`src/hooks/`) may import shared tasks (`src/tasks/`).
- Outside a flow, only its entry is imported (`~/flows/buyTicket`); its
  files are private to it, and flows don't import each other.
- A lib's core imports nothing from the app. Its `adapters/` may import the
  app (like `api/`) and the core's `index.ts`. The rest of the app imports a
  lib only through its adapter (`~/libs/featureFlags/adapters`).
- Tasks (`logic/tasks/`, `src/tasks/`) import nothing from React, zustand,
  `hooks/`, views, presenters, or local hooks, and only types from `api/`.
- Utils (`logic/utils/`, `src/utils/`) import nothing from React, hooks,
  tasks, presenters, or views. Presenters, hooks, and tasks import them;
  `logic/utils/` only from inside the same `logic/` folder.
- A child never imports from its parent. Data goes down through props, and
  events come up through callbacks.
- A view imports `./logic/usePresenter`, child components, and its CSS module.
  It never imports from `hooks/`, `tasks/`, or `api/` (type-only imports of API
  types for props are fine), and never imports local hooks or tasks from its
  own `logic/` folder.
- Local hooks (`Home/logic/useBrowseState.ts`) and tasks
  (`Home/logic/tasks/describeResults.ts`) are imported only from inside the
  same `logic/` folder.

## 9. Tests

- Every component folder has `Component.test.tsx`, which tests what the user
  sees and does with Testing Library (queries by role or label, not by class
  name).
- Every `logic/usePresenter.ts` has `logic/usePresenter.test.ts`, which tests
  the logic with `renderHook` and `act`, without rendering any markup.
- Every task has a test next to it (`logic/tasks/logout.test.ts`). Tasks are
  plain functions, so their tests are plain too: no `renderHook`, no `render`,
  and no global `fetch` mocks. Pass fakes that match the task's dependency
  types. A task that uses a store is tested against the real store (set it up
  with `setState`, check it with `getState`); `src/test/setup.ts` resets every
  store after each test:

  ```ts
  // src/routes/ProfileMenu/logic/tasks/logout.test.ts
  import { logout } from './logout'

  describe('logout', () => {
    it('clears the token even if revoking it fails', async () => {
      const tokens = { read: () => 'abc', clear: vi.fn() }
      const auth = { revokeSession: vi.fn().mockRejectedValue(new Error()) }

      await expect(logout({ auth, tokens })).rejects.toThrow()
      expect(tokens.clear).toHaveBeenCalled()
    })
  })
  ```

- `src/test/setup.ts` mocks `~/libs/analytics/adapters` for every test, so
  no test sends events. Check what was tracked with
  `expect(track).toHaveBeenCalledWith('favorite_added', { ... })`.
- A presenter test may mock its tasks (`vi.mock('./tasks/logout')`) to check
  only the wiring and the state, since the rules are covered by task tests.
- A view test may mock its presenter to check each state (loading, error,
  empty, results) in isolation:

  ```tsx
  // src/routes/Home/Home.test.tsx
  import { render, screen } from '@testing-library/react'

  import { Home } from '.'
  import { usePresenter } from './logic/usePresenter'

  vi.mock('./logic/usePresenter')

  const basePresenter = {
    query: '',
    changeQuery: vi.fn(),
    genres: [],
    selectedGenre: null,
    selectGenre: vi.fn(),
    visibleShows: [],
    page: 1,
    pageCount: 1,
    setPage: vi.fn(),
    status: 'idle',
    error: null,
  } satisfies ReturnType<typeof usePresenter>

  describe('Home', () => {
    it('shows a spinner while loading', () => {
      vi.mocked(usePresenter).mockReturnValue({
        ...basePresenter,
        status: 'loading',
      })
      render(<Home />)
      expect(screen.getByRole('status')).toBeInTheDocument()
    })
  })
  ```

- Single-use children are component folders, so they have their own
  `Component.test.tsx` too (`Home/Header/Header.test.tsx`). The parent's
  test doesn't need to repeat what the child's test already covers.

## 10. Checklist for a new component

- [ ] Decide where it goes: `ui/`, `components/`, the parent's `components/`,
  or a folder directly inside the parent's folder (section 3).
- [ ] Create the folder with `index.tsx` (the component itself),
  `Component.module.css`, and `Component.test.tsx`, even if the component is
  small or used once.
- [ ] Keep one component per file: `index.tsx` defines only this component.
- [ ] If it has logic, put it in `logic/usePresenter.ts` and test it in
  `logic/usePresenter.test.ts`.
- [ ] Put business rules in tasks under `logic/tasks/` (or `src/tasks/` when
  they're reused): functions named with a verb, plain TypeScript, no React,
  stores used directly, other dependencies passed in as abstractions, each
  with its own test.
- [ ] Put repeated or hard-to-read helper code in utils under `logic/utils/`
  (or `src/utils/` when several components need them).
- [ ] Make sure the view calls only `usePresenter()` / `usePresenter(props)`
  (or no hook at all) and renders.
- [ ] Keep every file at 120 lines or fewer; split views into children,
  presenters into local hooks and tasks (section 5).
- [ ] Import other components only by their folder path, never their inner
  files.
- [ ] Run `npm run check` and `npm run test:run`.

## 11. How these rules are enforced

`npm run check` runs Biome, which checks most of these rules automatically. The
config is in `biome.json`; a custom GritQL rule is in `biome-plugins/`.

| Rule                                                             | Biome check                                                                      |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| At most 120 lines per file (TS, TSX, CSS)                        | `style/noExcessiveLinesPerFile`                                                  |
| Named exports only (except `*.config.ts`)                        | `style/noDefaultExport`                                                          |
| Import a component by its folder, not its inner files            | `style/noRestrictedImports`, all files                                           |
| A view imports only `./logic/usePresenter` from `logic/`         | `style/noRestrictedImports`, override for `src/**/index.tsx`                     |
| A view calls only `usePresenter()`                               | plugin `biome-plugins/view-only-presenter.grit`                                  |
| Tasks import no React, hooks, or API implementations             | `style/noRestrictedImports`, override for `src/**/tasks/**`                      |
| `ui/` doesn't depend on app code                                 | `style/noRestrictedImports`, override for `src/ui/**`                            |
| `components/` never imports from `routes/`                       | `style/noRestrictedImports`, override for `src/components/**`                    |
| `api/` has no React or app imports                               | `style/noRestrictedImports`, override for `src/api/**`                           |
| Stores hold data only; tasks import them, not zustand            | `style/noRestrictedImports`, overrides for `src/stores/**` and `src/**/tasks/**` |
| Use a lib only through its adapter; its core imports no app code | `style/noRestrictedImports`, all files and overrides for `src/libs/**`           |
| Outside a flow, import only its entry                            | plugin `biome-plugins/flow-entry-only.grit`                                      |
| A flow's `api/` and `stores/` follow the rules of `src/`'s       | the `src/api/**` and `src/stores/**` overrides include `src/flows/*/...`         |

Things to know when changing the config:

- When several overrides match a file, the last one **replaces** the
  `noRestrictedImports` options of the others instead of merging them. That's
  why every override repeats the "import by folder" pattern. Keep it in each
  new override too.
- Import patterns match the import path as written. A relative import that
  doesn't name the folder, like `../Home/logic/usePresenter` from a
  sibling page, isn't caught.
- The view rules apply to `index.tsx` files. Since every component lives in
  an `index.tsx` (section 2), they cover every component; a component in any
  other file escapes them, which is one more reason not to write one.

These rules can't be checked by Biome, so they stay with code review and the
checklist above:

- every component folder has its `.module.css` and `.test.tsx` files;
- a file defines only one component, and only in `index.tsx` (no flat
  component files like `Header.tsx`);
- a component is placed by how often it's used (section 3);
- a child never imports from its parent;
- a presenter returns no JSX and imports no CSS;
- business rules live in tasks, not inline in presenters or hooks;
- a task's name is a verb;
- utils are placed and named by the rules in section 6, and hold no business
  rules;
- a task uses the stores directly and receives its other dependencies (the
  API) as arguments instead of importing them.
