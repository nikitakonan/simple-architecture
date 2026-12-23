# Test backlog

The test review covered 151 frontend and 44 Worker test files. The standard
runs passed all 631 tests. Shuffling test order with seed `3` reproduced one
frontend failure. All 202 Worker tests passed in shuffled order. The source scan
found no skipped, focused, or todo tests.

## P2

- [ ] **Isolate feature flag tests.** The polling case leaves `newSearch`
  enabled on a shared client, so the initial-state check fails if it runs
  afterward. Use a fresh client per test or check both states in one case.
  Verify that the default and shuffled runs pass.
  [Adapter test](src/libs/featureFlags/adapters/adapters.test.ts#L11)
- [ ] **Verify that late responses cannot overwrite newer results.** The
  cancellation test checks the abort signal and leaves the canceled promise
  pending. Complete the newer request, then resolve or reject the older one
  and assert that the newer data and success status are preserved.
  [Request hook test](src/hooks/useRequest.test.ts#L52)
- [ ] **Exercise checkout with a non-first choice and verify the resulting
  ticket.** The integration test starts with a completed purchase in the store
  and navigates to a placeholder page. The option-list click test only
  exercises index `0`. Start from a real show card, make a non-first choice,
  and verify the submitted order and the ticket displayed on the actual
  profile route. No browser end-to-end suite was found during the review.
  [Checkout integration test](src/flows/buyTicket/BuyTicketFlow.integration.test.tsx#L23)
  · [Option-list test](src/flows/buyTicket/components/OptionList/OptionList.test.tsx#L42)
- [ ] **Verify that fetched tickets reach the profile.** The presenter test
  returns an empty list, and the view test supplies tickets through a
  presenter mock. Exercise the real presenter with a nonempty API response
  and assert that the ticket appears. A failed initial load followed by a
  successful retry also verifies the retry button.
  [Tickets presenter test](src/routes/Profile/TicketsTab/logic/usePresenter.test.ts#L12)
  · [Tickets view test](src/routes/Profile/TicketsTab/TicketsTab.test.tsx#L50)

## P3

- [ ] **Use distinct theater and showtime IDs in the Worker purchase test.**
  Both IDs are `1` in the successful order, so a swapped response would
  satisfy the assertions. Buy with distinct IDs and verify that both the
  POST response and subsequent GET preserve the chosen theater and showtime.
  [Worker tickets route test](server/src/ticketsRoutes.test.ts#L6)
- [ ] **Assert analytics visit headings independently of the formatter.**
  The expected heading calls the same date and time helpers as production,
  so a change such as adding seconds can affect both sides. Use fixed local
  dates and literal expected headings.
  [Visit formatting test](src/routes/Analytics/logic/tasks/formatVisit.test.ts#L34)
