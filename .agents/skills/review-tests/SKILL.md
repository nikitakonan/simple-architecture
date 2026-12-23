---

name: review-tests
description: Review automated tests or test changes for their ability to catch real regressions. Use when asked to assess test quality, coverage of changed behavior, or the strength of unit, integration, or end-to-end tests.
---

# Review tests

Identify what could break in production while the reviewed tests still pass.
Use the spec, issue, documented contract, or user-visible behavior to establish
the expected result. Call out uncertainty when the contract is unclear.

## Review workflow

1. Use the requested scope. When reviewing a change, start with the diff and
   include existing tests that exercise the changed behavior. Read applicable
   repository testing guidance (for example, `docs/testing.md`).
2. Trace each important behavior from its normal entry point through the
   test setup, action, and assertions. Read fixtures, object models, mocks,
   global setup, and runner configuration where they affect that trace.
3. Identify a plausible fault, such as a click handler being disconnected,
   a stale request overwriting the latest results, or a failed write appearing
   successful. Work through which assertion would fail and why. For a bug fix,
   check whether the test would fail against the old behavior.
4. Run the narrow relevant test command when feasible. Use the run to verify
   execution and report any limits, such as unavailable dependencies. Keep a
   review read-only unless the user requests fixes.

## What to check

- **Mirror tests.** Look for expected values computed by production logic or
  by a duplicated implementation. Use known inputs and independently specified
  outcomes. Flag assertions about internal calls or order when those details
  can change without affecting the contract.
- **Overmocking.** Trace whether the interaction under review reaches the
  real code responsible for the outcome. Fakes are appropriate at boundaries
  such as HTTP or time. A mock call is meaningful when the call itself is
  part of the public contract, such as a component invoking its callback.
- **Weak assertions.** Look for render-only checks that miss the claimed
  behavior, truthiness in place of a meaningful value, snapshots that obscure
  the outcome, or negative assertions that pass before async work settles.
  Verify a specific result, error, state transition, or accessible change.
- **Skipped or masked failures.** Check for `.skip`, `.todo`, `.only`,
  disabled suites, changed discovery rules, and swallowed errors. Flag the
  behavior or suite that loses coverage and distinguish an intentional
  documented exclusion from one that hides a regression.
- **Brittle selectors.** Prefer observable UI contracts such as roles, names,
  and labels. Inspect selectors inside component object models as well.
- **Flaky or coupled setup.** Look for fixed sleeps, real time or services,
  unawaited interactions, and shared state that leaks between tests. Check
  timer cleanup, mock restoration, and fixtures for dependencies on run order.
- **Missing or duplicate coverage.** Focus on meaningful success, failure,
  and boundary cases that the change puts at risk. Check existing coverage
  before asking for another case. Prefer a unit test for a local rule, an
  integration test for module wiring, and an end-to-end test for a critical
  user flow. A missing test file or a coverage percentage alone is insufficient
  evidence of a gap.

## Report

Lead with actionable findings in severity order. For each finding, cite the
file and line, explain the regression that could slip through, and suggest the
smallest change that would catch it. Cite the changed production code when
there is no test to point to. Report test runs and what remains unverified
separately. Say so if the review found no actionable issues.
