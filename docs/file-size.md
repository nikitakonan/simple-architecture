# File size

## At most 120 lines per file

No file may be longer than **120 lines**, counted as formatted by Biome and
including imports. This applies to every source file: components, presenters,
hooks, tasks, API modules, CSS modules, and tests. When a file grows past the
limit, split it:

| What is too long        | How to split it                                                                        |
| ----------------------- | -------------------------------------------------------------------------------------- |
| A view (`index.tsx`)    | Extract child components and place them by the rules in [components.md](components.md) |
| `logic/usePresenter.ts` | Extract local hooks into `logic/` and business rules into `logic/tasks/`               |
| A local or shared hook  | Extract smaller hooks, or move the rules it applies into tasks                         |
| A task                  | Split it into smaller tasks in the same `tasks/` folder and compose them               |
| A CSS module            | Usually means the component needs children; their styles move with them                |
| A test file             | Group related behavior into smaller test files                                         |
| An `api/` module        | One file per resource (`shows.ts`, `people.ts`), types in `types.ts`                   |
