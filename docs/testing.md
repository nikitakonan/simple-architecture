# Testing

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
