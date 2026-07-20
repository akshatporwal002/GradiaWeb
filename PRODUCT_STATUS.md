# Aurelia product status

Updated: 20 July 2026

This document is the handoff point for the current “turn the skeleton into an actual product” goal.

## What is working now

### Student experience

- Authenticated student workspace with role-aware routing.
- Student home, curriculum, chapter, practice, review, progress, assignments, notes and settings routes.
- Full demo lesson at `#lesson` for derivatives/tangents:
  - interactive curve and tangent graph;
  - guided question with two-part hints (direction, then next working line);
  - compact multi-question practice set;
  - independent mastery kept separate from hinted/guided work;
  - progress and attempts persist through the event API when available and locally when offline;
  - LaTeX/KaTeX rendering for authored prompts using `$...$`, `$$...$$`, or `\\(...\\)` delimiters.
- Private student notes are stored separately from tutor-visible evidence.
- Tutor sharing is explicit: joining a group creates pending consent, and evidence is exposed only after acceptance. Sharing can be paused.

### Tutor experience

- Tutor workspace with overview, connected students, group details, student evidence, assignment list, assignment builder, curriculum and settings.
- Assignment builder supports approved lesson/practice content, due dates and recipient selection.
- Assignment state includes recipient IDs and per-student progress on the server.
- Tutor roster API is role-protected and only returns active group members.
- Tutor views exclude student private notes and administrative question/review data.

### Admin experience

- Admin overview, curriculum coverage, lesson draft editor, question bank, question editor, review queue, users and settings routes.
- Lesson blocks and question drafts autosave through events.
- Question review approval publishes a question into the student-visible bank.
- Students only receive published questions; tutors do not receive question drafts or review queues.
- Admin user listing is protected and redacts passwords/secrets.

### Platform foundations

- React/Vite frontend with a shared product shell, role-aware navigation, theme preference, reduced-motion preference and offline notice.
- Node API with bearer sessions, HMAC-signed tokens, sign-out revocation, role checks, CORS configuration and production session-secret guard.
- Event-based mutations rather than whole-state writes.
- Persisted client event outbox retries failed events after authentication or when the browser comes back online.
- File-backed server data is isolated through `AURELIA_DATA_DIR` for local/demo use.
- API smoke tests cover authentication, role boundaries, privacy redaction, consent, assignments, attempts, review/publish flows, private notes and token revocation.

## Verification completed

From the project root:

```bash
npm.cmd run test:api
npm.cmd run build
```

Both commands pass as of the update date. The build still reports a non-blocking chunk-size warning because KaTeX is bundled into the main client chunk.

## What remains

### Highest priority before calling this production-ready

1. Replace the JSON/file-backed repository with a real database and migrations. Preserve the current event contract so the UI does not need to change.
2. Add server-side authorization tests for every tutor/student/admin route, including revoked consent, suspended users and cross-group assignment access.
3. Add browser end-to-end tests for sign-in, role switching, lesson completion, notes privacy, tutor assignment recipients and admin publish-to-student visibility.
4. Add operational concerns: structured logging, request IDs, rate limiting, password reset, email verification, session refresh/expiry handling and error monitoring.
5. Split the KaTeX bundle with route-level or dependency-level code splitting.

### Product depth still to build

- A typed lesson block schema and production authoring workflow for interactive graphs, worked examples, hints and practice variants.
- More authored lessons beyond the current differentiation demo; non-demo curriculum entries are intentionally placeholders.
- Robust question validation: equivalent algebraic answers, units, tolerances, multiple response types and accessible spoken math.
- Tutor workflows for editing/archiving assignments, comments, reminders and group-level insights.
- Admin workflows for versioning, rollback, scheduling publication, permissions and audit history.
- Billing, paid generated-question credits, optional user API keys, AI tutoring and the related privacy/consent policy.
- Notifications, calendar/deadline views and responsive/mobile-specific product decisions.

## Important implementation locations

- `src/main.jsx` — marketing landing page and active demo lesson.
- `src/product/product-store.js` — local state, event mutations, hydration and offline outbox.
- `src/product/ProductApp.jsx` — role-aware product router boundary.
- `src/product/pages/StudentPages.jsx` — student routes.
- `src/product/pages/TutorPages.jsx` — tutor routes.
- `src/product/pages/AdminPages.jsx` — admin routes.
- `src/product/components/ProductShell.jsx` — shared shell and navigation.
- `src/product/components/FormulaText.jsx` — inline authored-math rendering.
- `server/index.mjs` — API, auth, persistence and privacy shaping.
- `scripts/smoke-api.mjs` — API verification.
- `PRODUCT_BLUEPRINT.md` — product model and role flows.
- `PRODUCT_IMPLEMENTATION_GUIDE.md` — implementation boundaries and migration guidance.

## Safe resume sequence

1. Start the API with a non-default `AURELIA_SESSION_SECRET` and a separate `AURELIA_DATA_DIR`.
2. Run the API smoke test and build before changing product behavior.
3. Add the database adapter behind the existing event handlers.
4. Add browser E2E coverage for the demo lesson and role boundaries.
5. Expand lesson content only after the lesson block schema is versioned.

The current state is a functional, testable product prototype with real role boundaries and persistence semantics. It is not yet a production SaaS deployment, and the remaining work above should be treated as the next backlog rather than hidden behind the prototype UI.
