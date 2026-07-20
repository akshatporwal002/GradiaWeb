# Aurelia Product Skeleton — Implementation Guide

This document is the instruction contract for any model or engineer continuing the Aurelia build. Read it together with `APP_IDEAS.md` and `METHODS_34_LESSON_PLAN.md` before changing product code.

## 1. Product promise

Aurelia is a premium VCE Mathematical Methods learning environment. It is not a generic LMS, chatbot wrapper, SaaS dashboard, or gamified quiz product.

The central experience is:

1. See a mathematical idea visually.
2. Manipulate it.
3. Work through one complete question without leaving the page.
4. Practise several compact questions together.
5. Record independent understanding separately from guided work.

Every screen should feel calm enough for sustained study and precise enough to deserve trust.

## 2. Non-negotiable design rules

- Use the current full-screen lesson as the visual benchmark.
- Prefer whitespace, alignment and typographic scale over boxes and separators.
- Do not add a card around every section.
- Do not add horizontal rules unless they communicate a real semantic boundary.
- Use warm ivory, charcoal, muted stone, deep green and restrained gold through tokens.
- Editorial serif is for conceptual headings; neutral sans-serif is for controls and metadata.
- Navigation is consistent across roles. Lesson mode intentionally removes normal application chrome.
- Motion uses opacity, blur and subtle scale. Do not slide whole pages around.
- Do not introduce gradients, glassmorphism, neon colour, generic analytics tiles or stock-dashboard components.
- Reuse the established spacing and button language before creating a new component.

## 3. Current repository map

```text
src/main.jsx                         Existing marketing site and full lesson prototype
src/product/ProductApp.jsx           Role-aware product entry point
src/product/routes.js                Canonical route registry and legacy aliases
src/product/product-model.js         Domain vocabulary, mock data and repository boundary
src/product/components/              Shared product shell and primitives
src/product/pages/StudentPages.jsx   Student route skeletons
src/product/pages/TutorPages.jsx     Tutor route skeletons
src/product/pages/AdminPages.jsx     Admin route skeletons
src/product/pages/AuthPages.jsx      Authentication and onboarding skeletons
src/product/product.css              Shared minimal application visual system
```

The product currently uses hash navigation because the existing Vite prototype does. Do not add a second ad-hoc routing approach. During the production migration, replace the hash registry with typed Next.js App Router routes while preserving route names and page responsibilities.

## 4. Canonical page map

### Public and identity

| Route | Purpose | Completion requirement |
| --- | --- | --- |
| `#home` | Marketing homepage | Existing premium landing experience remains public. |
| `#auth/sign-in` | Sign in | Real auth, validation, recovery and safe redirect. |
| `#auth/create-account` | Account creation | Role choice, consent and verified identity. |
| `#onboarding/student` | Student setup | Course confirmation and optional goals; ends in curriculum. |
| `#onboarding/tutor` | Tutor setup | Creates a group and explains consent-driven access. |

### Student

| Route | Primary outcome |
| --- | --- |
| `#student/home` | Resume the most meaningful learning action. |
| `#student/curriculum` | Browse the full Methods path. |
| `#student/chapter/differentiation` | Understand sequence, progress and prerequisites. |
| `#lesson` | Complete the authored tangent-line lesson. |
| `#student/practice` | Choose a purposeful practice mode. |
| `#student/practice/session` | Answer multiple compact questions on one page. |
| `#student/review` | Resolve misconceptions with equivalent retries. |
| `#student/progress` | Compare independent evidence with guided exposure. |
| `#student/assignments` | Complete tutor-selected work. |
| `#student/settings` | Manage learning preferences and tutor consent. |

### Tutor

| Route | Primary outcome |
| --- | --- |
| `#tutor/overview` | See only signals that suggest a useful intervention. |
| `#tutor/students` | Browse and filter connected students. |
| `#tutor/group/methods-tuesday` | Manage invite, consent and membership. |
| `#tutor/student/amelia` | Inspect a student’s permitted learning evidence. |
| `#tutor/assignments` | Monitor assigned work. |
| `#tutor/assignments/new` | Choose approved content, recipients and due date. |
| `#tutor/curriculum` | Preview what students see and assign it. |
| `#tutor/settings` | Manage tutor profile, groups and notifications. |

### Admin

| Route | Primary outcome |
| --- | --- |
| `#admin/overview` | Prioritise content quality and support work. |
| `#admin/curriculum` | Manage versioned course structure. |
| `#admin/lesson/draft` | Author typed lesson blocks. |
| `#admin/questions` | Search the versioned question bank. |
| `#admin/question/new` | Author question, validation, hints and solution. |
| `#admin/reviews` | Review mathematics, VCE scope and accessibility. |
| `#admin/users` | Resolve role, consent and account issues safely. |
| `#admin/settings` | Manage audited feature and mastery policy. |

## 5. Definition of done for every page

Do not call a page complete until it includes:

1. Real repository-backed data rather than importing mock arrays.
2. Loading state that preserves the final layout.
3. Meaningful empty state with one appropriate action.
4. Permission-denied state that does not leak whether a protected record exists.
5. Recoverable error state with retry.
6. Keyboard navigation and visible focus.
7. Tablet layout at 768–1100 px.
8. Accessible labels, semantic headings and screen-reader-friendly status updates.
9. URL-addressable state for meaningful filters or selected records.
10. Event instrumentation for the page’s primary product outcome.

Never use lorem ipsum. Use realistic VCE Methods content or a clearly labelled implementation brief.

## 6. Production architecture

The intended production stack is Next.js App Router + TypeScript + PostgreSQL/Supabase. The current Vite skeleton is intentionally mock-backed so UI work can continue without credentials.

### Migration boundaries

- Convert every product file to TypeScript before adding backend calls.
- Keep server data access in repository modules. Page components call repositories or server actions, never database clients directly.
- Use server-enforced role checks and database row-level security. Hiding a navigation link is not authorization.
- Use persistent database state for progress, attempts, assignments and content. Browser storage is allowed only for theme, dismissed notices and recoverable unsent form drafts.
- Store large authored assets in object storage and keep searchable metadata in PostgreSQL.
- Preserve immutable content versions referenced by historical attempts.

### Required repository interfaces

Each method returns `{ data, error, status }`. Errors must be typed and safe to display.

```ts
interface CurriculumRepository {
  getCourse(courseId: string): Promise<Result<Course>>
  getChapter(chapterId: string): Promise<Result<ChapterDetail>>
  getLessonVersion(lessonId: string, version?: number): Promise<Result<LessonVersion>>
}

interface LearningRepository {
  startOrResumeSession(lessonId: string): Promise<Result<LearningSession>>
  saveBlockState(sessionId: string, blockId: string, state: Json): Promise<Result<void>>
  recordAttempt(input: QuestionAttemptInput): Promise<Result<QuestionAttempt>>
  recordHint(input: HintEventInput): Promise<Result<void>>
  completeSession(sessionId: string): Promise<Result<CompletionSummary>>
}

interface TutorRepository {
  getGroups(): Promise<Result<TutorGroup[]>>
  createInvite(groupId: string): Promise<Result<GroupInvite>>
  getStudentEvidence(studentId: string): Promise<Result<StudentEvidence>>
  createAssignment(input: AssignmentInput): Promise<Result<Assignment>>
}

interface AdminRepository {
  saveLessonDraft(input: LessonDraftInput): Promise<Result<LessonVersion>>
  saveQuestionDraft(input: QuestionDraftInput): Promise<Result<QuestionVersion>>
  submitReview(entity: ContentEntityRef): Promise<Result<ContentReview>>
  publishVersion(entity: ContentEntityRef): Promise<Result<PublishedVersion>>
}
```

## 7. Domain and mastery rules

The source vocabulary is in `src/product/product-model.js`. Preserve these rules:

- `Lesson`, `Question` and their versions are separate entities.
- Every question belongs to one or more skills and may belong to an equivalent variant group.
- A question attempt stores the exact question version shown.
- Hint use and solution reveals are immutable events.
- Exposure, guided practice and independent mastery are separate.
- Any hint or revealed line makes that attempt guided.
- Guided work never raises independent mastery.
- A fresh equivalent question may provide later independent evidence.
- Very Hard questions exceed normal VCAA problem-solving demand without exceeding VCE content scope.
- Tutors see only students who accepted active group consent.
- Tutors never see private notes or future AI conversations unless a separate explicit share action exists.
- Publishing creates a new immutable version; it never rewrites historical content.

## 8. Lesson-block system

The admin lesson editor must eventually replace its placeholder with typed blocks:

```ts
type LessonBlock =
  | NoticeBlock
  | EditorialTextBlock
  | LatexBlock
  | InteractiveGraphBlock
  | AnimationBlock
  | GuidedQuestionBlock
  | PracticeSetBlock
  | RememberBlock
```

Every block needs:

- Stable ID and schema version.
- Student-facing content.
- Completion condition.
- Accessibility description.
- Skill tags where relevant.
- Editor form.
- Student renderer.
- Validation function.
- Preview fixture.

Use SVG/Canvas for 2D interactives. Use Three.js only when spatial manipulation is the concept. Remotion is for authored explanatory sequences, not general UI transitions.

## 9. Page-specific implementation priorities

### Student

1. Replace mock curriculum with the complete 39-lesson data.
2. Extract the current lesson into the typed lesson renderer.
3. Persist lesson stage and interaction state.
4. Persist compact practice sessions and individual checks.
5. Implement skill evidence and mastery snapshots.
6. Add review grouping based on explicit diagnostic codes, not vague AI summaries.

### Tutor

1. Implement invitation tokens and versioned consent.
2. Restrict queries to active memberships.
3. Build assignments only from published content versions.
4. Show evidence and misconception data with source attempts.
5. Add notifications only after assignment and intervention workflows are reliable.

### Admin

1. Build question CRUD and validation before building a visually elaborate editor.
2. Build lesson block schemas and preview fixtures.
3. Add review stages and immutable audit events.
4. Require trusted review before publication.
5. Add rollback by publishing a new corrective version or restoring a prior version—not by mutating history.

## 10. Instructions for a lower-cost implementation model

Use this exact workflow for each task:

1. Read this guide and the relevant page file completely.
2. State the single route and user outcome being implemented.
3. Identify the repository method and domain records required.
4. Preserve the shared shell and design tokens.
5. Replace only the relevant `BuildBrief`; do not redesign adjacent pages.
6. Implement loading, empty, error and permission states at the same time as success.
7. Add or update tests for the mastery/permission rules touched.
8. Run the production build.
9. Verify the route at desktop and tablet width.
10. Report what remains mock-backed.

### Quality prompt to prepend to future tasks

> You are implementing Aurelia, a premium VCE learning environment. Read PRODUCT_IMPLEMENTATION_GUIDE.md first. Preserve the current full-screen lesson as the visual benchmark. Use whitespace and typography rather than card grids or horizontal rules. Implement the requested route using the existing product shell, repository boundary and domain rules. Include loading, empty, error, unauthorised and tablet states. Do not invent backend data, weaken mastery rules, expose private student data, or change adjacent pages. Finish by building the app and listing any remaining mock boundary.

## 11. Out of scope for the first production release

- Generative AI chat.
- AI-generated question publication.
- Student note uploads and transformation.
- Tutor-authored public content.
- Subscriptions and payment enforcement.
- Mobile web parity or a mobile application.
- Additional VCE subjects.

The architecture may reserve clean extension points for these features, but the UI should not imply they already work.

