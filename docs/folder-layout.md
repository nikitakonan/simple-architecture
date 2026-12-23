# Folder layout

The tree shows the standard layout, using Home as an example.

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
│       ├── __tests__/
│       │   ├── Home.test.tsx
│       │   ├── models/               # component object model classes
│       │   ├── fixtures/             # local test data (if needed)
│       │   └── utils/                # local test helpers (if needed)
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

## Flows: `src/flows/`

A **flow** is a process of several screens that belong together, like
buying a ticket (theater → showtime → seat → summary). It works like a
micro-frontend: one folder, `src/flows/<flowName>/`, holds everything the
process needs, and the rest of the app sees only its entry point.

```
src/flows/buyTicket/
├── index.tsx           # BuyTicketFlow: the entry, which maps its own steps
├── __tests__/
│   ├── BuyTicketFlow.test.tsx
│   └── BuyTicketFlow.integration.test.tsx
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
  every rule in these pages applies to them as it does in `src/`. Code that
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
