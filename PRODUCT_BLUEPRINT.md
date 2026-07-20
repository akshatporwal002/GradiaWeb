# Aurelia product blueprint

This is the product contract for turning the Aurelia prototype into a real VCE Mathematical Methods learning platform. It keeps the visual language deliberately quiet: warm white, charcoal type, restrained green and gold, generous space, and no dashboard noise unless it helps a learner make a decision.

## Product promise

**One question, fully understood.** Aurelia should help a VCE student build durable mathematical understanding through visual intuition, guided working, independent practice and timely feedback. Every surface should answer one of three questions:

1. What should I learn next?
2. What do I understand independently?
3. What is the smallest useful action right now?

## Information architecture

The authenticated product uses one persistent shell across roles:

- **Brand mark**: always returns to the public landing page.
- **Primary navigation**: Learn, Practice, Progress, Assignments, Notes for students; Overview, Students, Assignments, Curriculum for tutors; Overview, Reviews, Questions, Curriculum, Users for admins.
- **Global actions**: search, theme, account menu, help and sign out.
- **Context rail**: only appears where it helps orientation (lesson outline, tutor cohort filter, admin review filters).
- **No duplicate shells**: landing, auth, student, tutor and admin each have a distinct mode, but navigation behaviour and spacing remain consistent.

Routes are hash-compatible today and can become server routes later:

```text
Public:      home, showcase, pricing, about
Auth:        sign-in, create-account, reset-password
Student:     student/home, curriculum, chapter/:id, lesson/:id,
             practice, practice/session, review, progress, assignments,
             notes, settings
Tutor:       tutor/overview, students, student/:id, assignments,
             assignment/new, curriculum, reports, settings
Admin:       admin/overview, reviews, questions, question/:id,
             curriculum, lesson/:id/edit, users, settings
Shared:      lesson/preview, not-found, offline
```

## Student journey

### First run

1. Student creates an account and selects VCE Mathematical Methods.
2. A short calibration asks confidence, study goal and exam date; it is skippable.
3. The student lands on **Today**, not an empty dashboard: one recommended lesson, one small practice set and a visible course map.
4. A tutor invite is optional. Joining a group always shows the sharing statement before evidence is visible to the tutor.

### Daily loop

`Today → Continue lesson → Guided question → Practice set → Self-check → Progress signal`

- **Today** prioritises one next action and keeps everything else secondary.
- **Curriculum** is a connected list of chapters, not a grid of equal cards. Completed work is marked quietly; jumping is always allowed.
- **Lesson** is a full-page learning canvas. The outline sits on the right as text only. Guided steps reveal one line at a time; the hint explains the move and the next reveal shows the resulting line. The original question remains in view.
- **Practice** puts several compact questions on one page. A worked question remains large and calm; practice questions are smaller and scannable.
- **Review** groups mistakes by skill or misconception and offers an equivalent retry, not a generic “try again”.
- **Progress** separates guided exposure from independent mastery and links every metric back to a lesson or practice action.
- **Notes** are private by default. Notes can be created from the lesson, tagged to a skill and searched later.

### Student states to design

Every page needs loading, empty, error, offline and success states. The important empty states are: no assignments, no notes, no practice attempts, no tutor connection and no published questions. Never leave a large blank canvas without a next action.

## Tutor journey

### First run

1. Tutor creates a tutor account and names a group (for example, “12M Methods — Term 3”).
2. Aurelia generates an invite code and a copyable consent explanation.
3. Tutor sees an empty roster with “Invite students” as the primary action.

### Weekly loop

`Overview → Cohort signal → Student detail → Assign or recommend → Review evidence`

- **Overview** shows group-level signals: students needing a nudge, lesson completion, independent mastery and overdue assignments. It must never rank students publicly.
- **Students** is a calm roster with search, group filter and last-active date. Each row opens a student detail page.
- **Student detail** shows only consent-approved evidence: lesson progress, practice accuracy, hint use, mastery trends and assignments. Private notes and future AI chats remain invisible.
- **Assignments** lets a tutor select a published question set, choose recipients, set a due date and add a short intention. After publishing, progress updates per student.
- **Reports** supports a date range and export later; the first version should prioritise readable evidence over charts.

Tutor actions must be reversible where possible: unassign, archive, edit due date and pause sharing should all preserve an audit trail.

## Admin journey

### Publishing loop

`Curriculum → Draft lesson → Validate → Preview as student → Review → Publish → Monitor`

- **Curriculum manager** owns course versions, order, prerequisites and publication state.
- **Lesson editor** uses blocks: orientation, visual model, guided question, practice set, self-check and accessibility description. Draft autosave is local first and server-synced when available.
- **Review queue** shows oldest first, with reviewer identity, validation errors, accessibility checks and a student preview.
- **Question bank** stores difficulty, skill tags, source, answer rules, distractors, hints and publication status. “Very hard” means above VCAA problem-solving complexity, never new content.
- **Users** supports role management, tutor groups, consent status, account suspension and audit history.
- **Settings** controls independent-mastery thresholds, feature flags, theme tokens and retention policy.

Nothing becomes visible to students by editing the draft. Publication creates an immutable course version; student attempts keep referring to the version they saw.

## Lesson contract

Each lesson should be authored as data, not hard-coded JSX:

```js
{
  id, title, chapterId, outcomes,
  blocks: [
    { type: 'orientation', ... },
    { type: 'interactive', graph, ... },
    { type: 'guidedQuestion', prompt, steps, hints },
    { type: 'practiceSet', questionIds },
    { type: 'selfCheck', rubric }
  ],
  accessibility, version, status
}
```

The renderer should support KaTeX/LaTeX, keyboard-operable graph controls, reduced motion, descriptive captions and a semantic text alternative for every visual.

## Domain rules

- Guided work improves **guided exposure**, not independent mastery.
- Revealing a hint pauses independent credit for that attempt; the student can retry an equivalent question to earn independent evidence.
- A tutor sees only active, consent-approved members of their group.
- Private notes are student-owned and excluded from tutor/admin state.
- Generated questions are a later capability. Paid generation can remain private; free BYO-key generation requires an explicit sharing choice before publication to the community library.
- Every mutation is an event with actor, timestamp, entity, version and audit metadata.

## Visual and interaction system

- Use one page rhythm: `eyebrow → large editorial heading → one clear action → content canvas`.
- Prefer hairline dividers only where they communicate hierarchy. Do not box every module.
- Use rounded pills for primary actions, never small rectangular dashboard buttons.
- Green is for active/confirmed progress; gold is for focus and curriculum metadata; charcoal is the reading colour.
- Motion is opacity, scale and gentle interpolation. Avoid vertical content jumps and autoplaying motion.
- Preserve URL state for filters, selected student, lesson step and practice set so refresh and sharing are safe.
- Every interactive control needs hover, focus, pressed, disabled and error states.

## Production cutover plan

### Phase 1 — reliable core

- Replace the local file adapter with Postgres/Supabase repositories.
- Add real identity, email verification, password reset and session rotation.
- Add row-level authorization for roles, groups, assignments, notes and reviews.
- Move lesson/question content into versioned tables with migrations.

### Phase 2 — learning quality

- Complete the Methods 3 & 4 lesson repository.
- Add attempt-level scoring, hint events, misconception tags and equivalent retries.
- Add accessibility QA for every interactive visual.
- Add analytics events with a documented retention policy.

### Phase 3 — collaboration

- Tutor notifications and weekly digest.
- Assignment comments and review notes.
- Admin audit log, scheduled publishing and rollback.
- Secure file uploads for student notes with malware scanning and size limits.

### Phase 4 — optional intelligence

- BYO API key vaulting with encryption and provider-specific consent.
- Paid generation with private-by-default storage.
- Community question library with moderation, attribution and takedown flow.
- AI tutor grounded only in published Aurelia content unless the student explicitly opts into another source.

## Definition of done for the first real release

- A student can create an account, join a tutor group, complete a full lesson, practise several questions, review mistakes, save a private note and return later on another device.
- A tutor can invite students, see consent-safe evidence and publish an assignment to selected students.
- An admin can draft, preview, review, publish and archive a lesson/question set.
- All three roles have consistent navigation, accessible empty/error/offline states and auditable server events.
- The landing page remains a premium editorial entry point; the app becomes a quiet instrument for learning rather than a collection of cards.
