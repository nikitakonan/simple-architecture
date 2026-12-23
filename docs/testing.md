# Testing

Start with a behavior the app promises and a realistic way it could break.
Add a test where it can catch that regression. A single test can protect
several modules working together, and a source file can be covered through
its caller. A test for a bug fix should fail with the bug present and pass
once it is fixed.

## Testing pyramid

- **Unit tests** make up most of the suite. They exercise a single task,
  utility, hook, presenter, or component. Keep them fast and light on memory.
  Use plain TypeScript for plain functions and render only when the unit
  depends on React or the DOM.
- **Integration tests** are fewer. They verify how real modules work together
  across a boundary and can substitute external services with fakes. For
  example, the ticket purchase integration test exercises the routes and
  purchase state together with a mocked API.
- **End-to-end (E2E) tests** are the smallest group. Reserve them for critical
  user flows, such as completing a ticket purchase in a real browser with the
  app and API running. Cover edge cases at the lowest layer that can verify
  them.

## File placement

Put tests for hooks, presenters, tasks, utilities, and other non-component
modules next to their source. For example, `src/hooks/useDebounce.test.ts`
sits next to `src/hooks/useDebounce.ts`.

Put rendered component tests and their support files in the component's
`__tests__/` folder. Create `fixtures/` and `utils/` there when needed.

```text
src/ui/Chip/
├── index.tsx
├── Chip.module.css
└── __tests__/
    ├── Chip.test.tsx
    └── models/
        └── ChipModel.ts
```

A component object model is a test-only class in `__tests__/models/` that
encapsulates Testing Library queries. Use roles and accessible names or labels
to locate elements. Expose elements through getters that query the current DOM,
and keep behavior assertions in the test. For example,
`new ChipModel('Drama 4').button` finds the chip by its accessible button name.

## Writing tests

- For views, use Testing Library and `userEvent` to exercise interactions
  and verify visible or accessible outcomes such as error messages or the
  pressed state of a toggle.
- For behavior exposed by a presenter, use `renderHook` and `act` when a
  direct hook test is the clearest way to exercise it. Use a component or
  integration test when the behavior depends on how the layers work together.
- For tasks, call the function directly and use fakes for dependencies such
  as the API when needed. For tasks that use a store, set up the real store
  with `setState` and inspect it with `getState`. Frontend test setup resets
  stores after each test.
- Frontend setup in `src/test/setup.ts` mocks `~/libs/analytics/adapters`.
  Assert on calls to `track` when analytics is part of the behavior.
- For a frontend test that needs routing, use `renderWithRouter` or
  `renderHookWithRouter` from `~/test/renderWithRouter`.

## Pitfalls to avoid

- **Mirror tests.** Derive inputs and expected outcomes from the spec or
  public contract. Copying the implementation's calculation into the test
  can reproduce the same bug in both places. Use concrete expected values.
- **Overmocking.** Keep the behavior under test and the modules it needs
  real. Use fakes at boundaries such as the network to control inputs and
  failures. Mocking the module responsible for the outcome can leave a test
  that only exercises its own setup.
- **Weak assertions.** Assert what should happen after an action or in a
  particular state. Checking that a Chip renders leaves its click behavior
  untested. Clicking it and verifying that it calls the supplied handler
  catches a broken interaction.
- **Skipped tests.** Investigate failing tests and fix the code or correct
  the expectation if the spec changed. Using `.skip` to get a green run
  hides the failure.
- **Brittle selectors.** Prefer roles, accessible names, and labels. CSS
  classes and DOM nesting can change during an ordinary refactor.
- **Flaky setup.** Give each test its own initial state and await observable
  outcomes. Use controlled timers for timed behavior such as debouncing.
  Shared state, fixed sleeps, and live services can make outcomes unreliable.
- **Duplicate coverage.** Test each scenario at the lowest layer that can
  catch the regression. Add a higher-level case when it checks a separate
  risk, such as broken wiring between modules.

Run the frontend suite with `npm run test:run` and the Worker suite with
`npm --prefix server run test:run`.

## Browser smoke test

After installing the frontend and Worker dependencies, install Chromium with
`npx playwright install chromium --only-shell` and run `npm run test:e2e`.
Playwright starts the local app on port 4173 and the Worker on port 8788.
The test uses live TVmaze, so it needs an internet connection. It buys a ticket
and verifies that the same choice appears in the profile after a reload.
Keep browser selectors in the page object under `e2e/models/` and assertions
in the spec.
