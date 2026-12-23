# Checklist for a new component

- [ ] Decide where it goes: `ui/`, `components/`, the parent's `components/`,
  or a folder directly inside the parent's folder (see [components.md](components.md)).
- [ ] Create the folder with `index.tsx` (the component itself) and a
  `Component.module.css` if it renders its own elements.
- [ ] Identify the behaviors at risk and test them at the lowest layer that
  can catch a regression. Put component tests and their support files in
  `__tests__/` ([testing.md](testing.md)).
- [ ] Keep one component per file: `index.tsx` defines only this component.
- [ ] If it has logic, put it in `logic/usePresenter.ts`.
- [ ] Put business rules in tasks under `logic/tasks/` (or `src/tasks/` when
  they're reused): functions named with a verb, plain TypeScript, no React,
  stores used directly, and other dependencies passed in as abstractions.
- [ ] Put repeated or hard-to-read helper code in utils under `logic/utils/`
  (or `src/utils/` when several components need them).
- [ ] Make sure the view calls only `usePresenter()` / `usePresenter(props)`
  (or no hook at all) and renders.
- [ ] Keep every file at 120 lines or fewer; split views into children,
  presenters into local hooks and tasks (see [file-size.md](file-size.md)).
- [ ] Import other components only by their folder path, never their inner
  files.
- [ ] Run `npm run check` and `npm run test:run`.
