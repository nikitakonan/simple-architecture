# Dependency rules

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
