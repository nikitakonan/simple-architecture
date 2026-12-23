# Components

## Every component lives in its own folder

Two rules apply to **every** component, with no exceptions for small or
single-use ones:

1. **One component per file.** A file defines exactly one React component, and
   that file is always the `index.tsx` of the component's folder. There are no
   flat component files like `Home/Header.tsx`, and no second "helper"
   component declared next to the main one in the same file. If you need
   another component, give it its own folder.
2. **Every component has its own folder.** This holds for single-use children
   that live directly in the parent's folder (see [Where a child component goes](#where-a-child-component-goes)),
   not only for components in `components/`, `src/components/`, or `src/ui/`. If
   the component has logic, it goes in a `logic/` folder inside the component's
   folder; a component without logic has no `logic/` folder (see
   [views-and-presenters.md](views-and-presenters.md)).

A component folder is named after the component (PascalCase) and contains:

| File / folder                  | Required | Purpose                                                                                                      |
| ------------------------------ | -------- | ------------------------------------------------------------------------------------------------------------ |
| `index.tsx`                    | yes      | The component itself (the view) and the folder's entry point                                                 |
| `Component.module.css`         | yes\*    | The component's styles (CSS Modules only)                                                                    |
| `__tests__/Component.test.tsx` | optional | Tests for view behavior, with the object model in `__tests__/models/`                                        |
| `logic/usePresenter.ts`        | if logic | The presenter: state, effects, handlers                                                                      |
| `logic/usePresenter.test.ts`   | optional | Tests for presenter behavior with `renderHook`                                                               |
| `logic/useSomething.ts`        | optional | Local hooks the presenter is split into (see [views-and-presenters.md](views-and-presenters.md#local-hooks)) |
| `logic/tasks/someTask.ts`      | optional | Business tasks the presenter calls (see [tasks.md](tasks.md))                                                |
| `logic/utils/someUtil.ts`      | optional | Small helper functions (see [tasks.md](tasks.md))                                                            |
| `Child/`                       | optional | Child components that are used once (see [Where a child component goes](#where-a-child-component-goes))      |
| `components/`                  | optional | Child components that are reused in this subtree                                                             |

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
same component folder (`./logic/usePresenter`, `./ShowCard`, or `..` from a
component test to its view). The alias maps
`~/*` to `src/*` in `tsconfig.app.json` (`paths`) and `vite.config.ts`
(`resolve.alias`), so Vite, Vitest (including `vi.mock('~/...')`), and `tsc`
all resolve it.

## Where a child component goes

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
   `Header.module.css`, a `logic/` folder if it has logic, and
   `__tests__/Header.test.tsx` when a view test provides coverage for a
   regression risk. It isn't exported from the parent's `index.tsx`; it's an
   implementation detail.

"Used once" means a single place in the JSX. A component rendered inside one
`.map()` is still used once.

A single-use child is a full component folder like any other (see
[Every component lives in its own folder](#every-component-lives-in-its-own-folder)).
If it needs its own state or effects, add `logic/usePresenter.ts` to its folder.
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
