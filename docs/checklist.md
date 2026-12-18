# Checklist for a new component

- [ ] Decide where it goes: `ui/`, `components/`, the parent's `components/`,
  or a folder directly inside the parent's folder (see [components.md](components.md)).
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
  presenters into local hooks and tasks (see [file-size.md](file-size.md)).
- [ ] Import other components only by their folder path, never their inner
  files.
- [ ] Run `npm run check` and `npm run test:run`.
