# How the rules are enforced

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
  an `index.tsx` (see [components.md](components.md)), they cover every
  component; a component in any other file escapes them, which is one more
  reason not to write one.

These rules can't be checked by Biome, so they stay with code review and the
[checklist](checklist.md):

- a component that renders its own elements has a `.module.css` file;
- component tests live in `__tests__/` and assert behavior that could regress;
- a file defines only one component, and only in `index.tsx` (no flat
  component files like `Header.tsx`);
- a component is placed by how often it's used (see [components.md](components.md));
- a child never imports from its parent;
- a presenter returns no JSX and imports no CSS;
- business rules live in tasks, not inline in presenters or hooks;
- a task's name is a verb;
- utils are placed and named by the rules in [tasks.md](tasks.md), and hold no
  business rules;
- a task uses the stores directly and receives its other dependencies (the
  API) as arguments instead of importing them.
