# Aurelia

A premium VCE Mathematical Methods learning product with connected student, tutor and admin workflows. The local adapter is intentionally small, but the page contracts and domain events are shaped for a production backend.

## Start here

1. Read `PRODUCT_IMPLEMENTATION_GUIDE.md` for the product architecture, routes, quality bar and continuation instructions.
2. Read `APP_IDEAS.md` for the product vision and confirmed decisions.
3. Read `METHODS_34_LESSON_PLAN.md` for the initial 39-lesson curriculum.

## Local development

```bash
npm install
npm run dev
```

To run the persistent development API alongside Vite, use a second terminal:

```bash
npm run api
```

The API listens on `http://127.0.0.1:8787` and stores its development snapshot in
`server/data/product-state.json`. Set `VITE_API_URL` when the API is hosted
elsewhere. The browser store remains offline-first and falls back to
`localStorage` when the API is unavailable.

For a deployed API, copy `.env.example`, set a long random
`AURELIA_SESSION_SECRET`, configure `AURELIA_ALLOWED_ORIGIN` to the frontend
origin, and use a non-development `AURELIA_DATA_DIR`. The server refuses to
start in production with the development signing secret.

Useful routes:

- `#home`
- `#student/home`
- `#student/curriculum`
- `#student/notes`
- `#lesson`
- `#tutor/overview`
- `#admin/overview`

The product pages are now backed by a persistent development API contract. The
development API issues signed seven-day session tokens for the seeded demo
identities and rejects unauthenticated state/event requests. It is still a
local adapter: replace the demo identity map with production authentication,
row-level authorization, encryption and multi-tenant isolation before launch.

`src/product/product-store.js` keeps the UI contracts stable while syncing
practice attempts, mastery changes, lesson progress, profile/preferences,
tutor assignments and admin review decisions to the API when available. The
guided lesson at `#lesson` uses the same store and records progression through
`lesson.progressed`, so resuming from the student workspace does not create a
second disconnected learning state. Whole-state API writes are intentionally disabled;
mutations must use the role-scoped event contract. Replace `server/index.mjs` with authenticated
Supabase/Postgres repositories before launch without changing the page contracts.

Tutor monitoring uses `GET /api/tutor/students`, which returns only active,
consent-approved group members and aggregate learning evidence. It intentionally
does not expose private notes or raw student conversations.

## Demo lesson contract

The current `#lesson` route is the reference experience for the first VCE
differentiation lesson:

- the graph is keyboard- and pointer-accessible;
- hints reveal a direction before revealing the next working line;
- the working question remains large while practice questions stay compact;
- hinted work is guided evidence, while an unhinted correct set earns independent mastery;
- stage, completion and typed practice answers persist through the event API;
- published practice prompts can use inline `$...$`, `$$...$$`, or `\(...\)` notation and render as accessible KaTeX;
- reduced-motion preferences remove transitions without changing lesson meaning.

Future lesson content should preserve this interaction contract and replace the
content data, rather than forking the lesson state model.
