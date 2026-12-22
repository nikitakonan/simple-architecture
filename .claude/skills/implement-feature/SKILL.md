---

name: implement-feature
description: Turn a feature request into working code. Deconstruct the requirements, ask thorough clarifying questions until every ambiguity is resolved, then implement it following this repo's architecture. Use when the user asks to build, add, implement, extend, or change a feature, page, screen, or flow.
---

# Implement feature

Take a feature request from the user, disambiguate it completely, and then
implement it. The goal of the questioning is **not** to guess the obvious or
to re-read what the codebase already answers — it is to nail down every
decision that only the user can make, so that the implementation is built
right the first time.

Work in four phases. Do not skip ahead: never write code while a decision
that could change where the code goes is still open.

## Phase 1 — Deconstruct the requirement

Before asking anything, understand the request and the codebase:

1. Restate the request in one or two sentences to confirm what is being built.
2. Read `AGENTS.md`, `docs/architecture.md` and the other pages under `docs/`
   that are relevant. Note what the existing app already does (routes, stores,
   tasks, flows, libs, server endpoints) so you never ask about something the
   repo already answers.
3. Build a short list of the concrete decisions that are genuinely open.

## Phase 2 — Ask clarifying questions

Ask **as many questions as needed** to remove ambiguity. Do not stop at one
round: after each set of answers, check whether anything new became ambiguous,
and keep asking until there are no open product decisions left.

**How to ask:**

- Use the available structured question tool for decisions with a small,
  enumerable set of answers (`AskUserQuestion` in Claude Code or the input
  tool in Codex). If unavailable, ask in prose. Put the recommended option
  first and mark it "(Recommended)". Group questions by theme.
- Ask in prose for open-ended decisions (exact copy, URL paths, API shapes,
  acceptance criteria), one theme per message, and wait for the answer.
- When the user answers "you decide" or "whatever", pick a sensible default,
  state it in one line, and move on — don't ask again.
- When a question has no real ambiguity (there is one obvious answer), don't
  ask it. State the assumption you made in the final spec instead.

**Question bank — work through every category that applies to the request:**

1. **Scope and outcome**
   - What is the exact user-facing outcome, in one sentence?
   - Is this a brand-new feature or a change to an existing one? If a change,
     what is the current behaviour, and what should it become?
   - What is explicitly out of scope for this pass?

2. **Placement** (see `docs/architecture.md`, `docs/components.md`)
   - A new route in `src/routes/`? If so, what path, and is it added to
     `App/Routes/index.tsx` and `~/utils/paths`?
   - Part of an existing route (a child component or a new state)?
   - A multi-step flow in `src/flows/`?
   - A shared component in `src/components/`, a primitive in `src/ui/`, or a
     single-use child inside a parent's folder?

3. **Data and state** (see `docs/model-layer.md`)
   - Where does the data come from: the app's own API server, TVmaze, or local
     state?
   - Does it need new shared state in a `src/stores/` store, or is local state
     (`useState` in a presenter) enough?
   - Does the state persist across reloads (zustand `persist` / localStorage)?
   - Is it per-user (needs a session) or global? What happens for a guest?

4. **Backend / API contract** (see `server/src/contract.ts`, `src/api/types.ts`)
   - Does this need a new or changed endpoint in `server/`? If so: method,
     path, request params/body, and response shape.
   - Does the contract change on **both** sides (server and `src/api/types.ts`)?
   - What is the error behaviour (status codes, retryable)?

5. **UX and behaviour states**
   - Initial state before any interaction?
   - Loading, error (is there a retry?), empty (what message?), and success
     states — what does each show?
   - Does input need debouncing? Do in-flight requests need aborting with
     `AbortController` / `~/hooks/useRequest`?
   - Pagination, filtering, sorting, or searching? How many items per page, and
     is it done on the server or the client?
   - Edge cases: empty input, very long input, duplicates, offline, zero results.

6. **Auth, flags, and analytics**
   - Guest vs signed-in behaviour; does a guest see it at all?
   - Behind a feature flag (like `buyTicket`), or always on?
   - What analytics events should be recorded with `track(name, props)`, and at
     which point is the outcome known? (Never include personal data.)

7. **Design and accessibility**
   - Any visual direction, or free-form? Reuse existing `src/ui/` primitives?
   - Keyboard, focus, and label requirements; anything mobile-specific?

8. **Testing and acceptance**
   - Which layers need tests (view, presenter, tasks, API), and which scenarios?
   - Concrete acceptance criteria: "given … when … then …".

## Phase 3 — Write the spec

Once the questions are exhausted, write a compact spec and show it to the user:

- One-paragraph summary of what will change.
- The placement decision (which files/folders, and why).
- The data/state and API/contract decisions.
- The behaviour states and edge cases.
- The test plan.
- Any assumptions you made where the user said "you decide".

Get a quick confirmation (or correction) before writing code. This is the last
checkpoint: after it, treat the spec as decided.

## Phase 4 — Implement

Follow `docs/` exactly, and the checklist in `docs/checklist.md`:

- One component per folder; every component has `index.tsx`, its
  `Component.module.css`, and `Component.test.tsx`; logic goes in
  `logic/usePresenter.ts` (state/effects/handlers), local hooks, and
  `logic/tasks/` (framework-agnostic, verb-named, stores used directly, other
  dependencies passed in as arguments).
- Import anything outside the current folder through the `~/` alias, by folder,
  never into another component's `logic/`.
- No file over 120 lines. Named exports only. CSS Modules only.
- Change `server/src/contract.ts` and `src/api/types.ts` together when a
  contract changes.
- Add analytics events to `libs/analytics/adapters/events.ts` first.

Verify before finishing:

```
npm run check
npm run test:run
```

Then report what was implemented, what was tested, and any assumptions that are
still worth the user re-confirming.
