# Aurelia — Product & Experience Ideas

## North star

Aurelia is an ATAR-focused learning platform that treats knowledge as something beautiful, interactive, and deeply personal. It launches as a VCE Mathematical Methods companion for students, with tutors using it as a supplementary monitoring resource. It should feel less like a dashboard or chatbot and more like entering a contemporary library of ideas.

The experience should communicate intelligence, wonder, curiosity, craftsmanship, and calm confidence.

## Current homepage direction

- A classical, non-video hero with warm marble, editorial typography, architectural linework, and a sculptural library illustration.
- A refined Radix navigation menu with **Learn**, **Discover**, and **Curriculum** pathways.
- A horizontally responsive lesson showcase beneath the hero.
- The showcase tracks move left and right in response to normal vertical scrolling; they do not pin or pause the page.
- Lesson cards are premium marble exhibits with real visual language for ideas such as calculus, geometry, physics, chemistry, probability, biology, vectors, statistics, integrals, AI tutoring, and exam practice.

## Design principles

- Prefer warm marble, parchment, walnut, deep library green, and restrained gold.
- Use charcoal rather than pure black for text.
- Use large editorial typography, generous whitespace, and quiet hierarchy.
- Cards may have physical surfaces when useful; avoid full-page colour washes, video tints, or generic glass overlays.
- Motion should be intentional: fading, subtle blur, and scroll-linked horizontal movement are preferred over unnecessary vertical movement.
- Keep interactions responsive and avoid effects that block or hijack normal scrolling.

## Product pillars

### 1. The living curriculum

Lessons should be objects students can manipulate rather than videos they passively watch.

- Interactive calculus graphs
- Geometry constructions
- Physics simulations
- Chemistry molecules
- Probability trees
- Biology animations
- Function transformations
- Vectors and 3D mathematics
- Statistics and data stories
- Integrals and derivatives
- Financial mathematics

The initial launch subject is **VCE Mathematical Methods**. The platform should expand to further VCE subjects and, later, other curricula when there is proven demand.

The study order will be supplied by the product owner and should be treated as the source of truth for the Methods contents gallery.

### 2. The learning guide

An AI tutor should guide without replacing thinking.

- Notices misconceptions and changes in confidence.
- Offers a useful question before giving an answer.
- Adapts the explanation style to the learner.
- Remembers goals, prior understanding, and revision needs.
- Helps students connect topics instead of treating them as isolated modules.

The guide should pair gorgeous worked examples and considered transitions with guided problem solving. The interaction model is inspired by Brilliant: visual, bite-sized, and active rather than lecture-led.

Individual lessons should:

- Use guided learning rather than long text explanations.
- Prioritise diagrams, interactions, animation, and concise prompts.
- Use animation where it genuinely improves intuition; possible implementation tools include Remotion for authored motion sequences and Three.js for manipulable 3D learning objects.
- Follow the guided experience with questions so students apply the idea immediately.

Recommended lesson rhythm:

1. **Visual hook** — a concise, striking question or animation that makes the idea worth understanding.
2. **Guided exploration** — the student manipulates or observes the idea through small prompts.
3. **Worked example** — an elegant, step-by-step application with only the necessary explanation.
4. **Practice** — students apply the idea through tiered questions.
5. **Remember** — one concise takeaway, saved insight, or future review prompt.

### 3. The knowledge map

Progress should feel like an expanding constellation of connected ideas, not a checklist.

- Concepts explored
- Connections made between topics
- Mastery confidence
- Curiosity streaks
- Suggested next ideas
- Revision paths before exams

## Confirmed product decisions

- **Primary users:** VCE students; tutors use the platform as a supplementary resource.
- **First signed-in destination:** a gallery / contents menu where students choose what to learn.
- **Question generation:** supports both VCAA-style practice and adaptive questions based on topic-level weakness.
- **Question bank difficulty:** questions are labelled **Easy**, **Medium**, **Hard**, or **Very Hard**. Very Hard questions stay within the Methods content boundary but demand problem-solving beyond standard VCAA level.
- **Hints and solutions:** students can reveal hints and worked solutions. A question that uses a hint should not count toward mastery progress; students need to complete an equivalent fresh question independently to earn progress.
- **Tutor view:** begins lightweight, with room to grow into richer class and assignment features.
- **Student notes:** private note upload and conversion is valuable, but not a launch priority. The eventual output should be selected based on the learner's need (for example: summary, flashcards, lesson, or question set).
- **Experience priorities:** interactive visual lessons, premium visual craft, guided problem solving, and bite-sized progress.
- **Brand system:** no final name, logo, or colours are chosen. All interface values should use changeable design tokens and theme variables from the start.

## Core launch experience

1. Student signs in.
2. Student lands on the Methods contents gallery.
3. Student selects a topic and begins a visual, guided lesson.
4. Student works through examples and can generate more VCAA-style or adaptive questions at any point.
5. Progress is recorded at the topic and skill level.
6. A tutor can view a concise summary of progress and areas needing support.

## Initial clickable prototype scope

- **Curriculum scope:** VCE Mathematical Methods **Units 3 and 4 only**.
- **Default entry point:** keep the public marketing homepage as the first screen; its primary CTA leads into the student experience.
- **Student experience:** dashboard, Units 3–4 contents gallery, and a full sample lesson on derivatives / tangent lines.
- **Sample lesson interaction:** use a mixture of typed responses and multiple-choice self-checks.
- **Completion rule:** a student completes the guided sequence and independently answers at least one self-check question correctly.
- **Tutor experience:** a lightweight dashboard with a small fictional group of students.
- **Theme:** support light and dark modes from the start. The dark mode should be neutral charcoal rather than library green or walnut.

## Suggested next pages

1. **Subject library** — a browseable home for Mathematics, Physics, Chemistry, Biology, English, and more.
2. **Subject detail page** — topic map, featured explorations, learning paths, and recent progress.
3. **Interactive lesson page** — full-screen simulation, notes, prompts, and AI guidance.
4. **Student progress page** — knowledge map, mastery, streaks, and revision plan.
5. **AI guide page** — explain how the tutor works through concrete examples.
6. **Membership page** — a restrained, premium explanation of access and pricing.
7. **Onboarding** — select subjects, goals, confidence, and exam timetable to personalise the first learning path.

For the VCE Methods launch, the first three to design and build are:

1. **Methods contents gallery**
2. **Interactive topic / lesson page**
3. **Student progress page**

## Homepage evolution

The homepage can become a sequence of calm, self-contained ideas:

1. Classical hero — what Aurelia is.
2. Interactive lesson showcase — what learning feels like.
3. Subject library — where a learner can go.
4. AI guide — how support adapts to the learner.
5. Knowledge map — how progress becomes visible.
6. Membership invitation — a clear next step.

## Interaction guidelines

- Use `Framer Motion` for scroll-linked horizontal rails, opacity, and blur transitions.
- Avoid autoplaying content unless it supports comprehension and can be paused.
- Do not pin sections for long periods when normal page scrolling would be more natural.
- Prefer state changes that fade in and fade out cleanly.
- Make every interactive preview feel plausible and useful, not decorative.

## Open questions

- Which specific VCE Methods study-design areas should be in the first release?
- Should the student choose a target study score, exam date, or weekly time budget during onboarding?
- What should tutors see in the lightweight first view: completion, time spent, accuracy, confidence, weak skills, or all of these?
- What should be the first dashboard layout for tutors, and which student signals should be the most prominent?
- Will the platform begin as a student subscription, tutor licence, freemium experience, or another model?
- Will lessons be authored internally, by educators, or through a creator platform?
- Should the AI guide have a named personality, or stay quietly embedded in the experience?
- What is the first conversion action: create an account, take a diagnostic, or explore a lesson?

## VCE positioning

Until more curricula are supported, the product should explicitly identify itself as a **VCE** learning platform in navigation, learning paths, question labels, and progress language. This gives students confidence that the content is relevant to their course and assessment context.

## AI and pricing direction

- AI-powered question generation is a premium feature rather than a free unlimited utility.
- A future option may let students supply their own AI provider API key for chatbot access. This must be designed as an opt-in advanced setting, with keys encrypted and used server-side only—never exposed in browser code.
- The product should make clear that users remain responsible for provider usage costs when using their own key.

### Proposed generation modes

Offer a clearly explained choice at generation time:

| Mode | Cost model | Question visibility |
| --- | --- | --- |
| **Community generation** | Student supplies their own API key; no Aurelia generation charge | Generated questions are submitted to the shared question-bank review queue |
| **Private generation** | Student pays Aurelia for generation | Generated questions remain private to that student by default |

Important safeguards:

- Never share raw personal notes, uploaded files, student names, or other personal context.
- Make the sharing condition explicit before the request is generated, rather than burying it in terms.
- Let students see the proposed question set before it is submitted.
- Run answer checking, duplicate detection, VCE topic validation, difficulty calibration, and safety review before publishing any question.
- Publish approved contributions anonymously and give contributors appropriate credits or generation benefits.

## Current implementation notes

- The visual homepage lives in `src/main.jsx`.
- Reusable Radix menu primitives live in `src/components/ui/navigation-menu.jsx`.
- Styling is split into focused CSS files under `src/`.
- The original library video asset remains in `public/` but is not currently used in the hero.
