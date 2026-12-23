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

The rules are split into focused pages:

- [Folder layout](folder-layout.md) — where files live, and how a multi-step flow is structured.
- [Components](components.md) — one component per folder, and where a child component goes.
- [Views and presenters](views-and-presenters.md) — what the view renders vs. what the presenter holds, plus local hooks.
- [File size](file-size.md) — the 120-line limit and how to split a file that outgrows it.
- [Tasks](tasks.md) — business logic as plain functions, and utils.
- [Model layer](model-layer.md) — `api/`, `hooks/`, stores, and libs.
- [Dependency rules](dependency-rules.md) — what may import what.
- [Testing](testing.md) — the testing pyramid, test placement, and component object models.
- [Checklist](checklist.md) — the steps for adding a component.
- [Enforcement](enforcement.md) — which rules Biome checks, and how the config works.
