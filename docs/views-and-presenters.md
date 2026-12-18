# Views and presenters

## Logic lives in `logic/`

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
- delegates business rules to **tasks** (see [tasks.md](tasks.md)) and passes
  them their dependencies; it doesn't implement business rules inline;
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

## Local hooks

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
