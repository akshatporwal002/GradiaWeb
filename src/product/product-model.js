/**
 * AURELIA PRODUCT CONTRACT
 * ------------------------
 * This file is the temporary source of truth for the product skeleton.
 * A future backend must preserve these concepts even if the transport changes.
 * Replace the mock exports with repository calls; do not let page components
 * query Supabase/Postgres directly.
 */

export const roles = ['student', 'tutor', 'admin'];

export const roleNavigation = {
  student: [
    ['student/home', 'Learn'],
    ['student/practice', 'Practice'],
    ['student/progress', 'Progress'],
  ['student/assignments', 'Assignments'],
    ['student/notes', 'Notes'],
  ],
  tutor: [
    ['tutor/overview', 'Overview'],
    ['tutor/students', 'Students'],
    ['tutor/assignments', 'Assignments'],
    ['tutor/curriculum', 'Curriculum'],
  ],
  admin: [
    ['admin/overview', 'Overview'],
    ['admin/curriculum', 'Curriculum'],
    ['admin/questions', 'Questions'],
    ['admin/reviews', 'Reviews'],
    ['admin/users', 'Users'],
  ],
};

export const curriculum = {
  id: 'vce-methods-34',
  title: 'VCE Mathematical Methods',
  subtitle: 'Units 3 & 4',
  year: '2026',
  units: [
    {
      id: 'unit-3',
      label: 'Unit 3',
      title: 'Functions, algebra and differentiation',
      chapters: [
        { id: 'function-language', number: '01', title: 'Function language & transformation', progress: 72, lessons: 6, status: 'in-progress' },
        { id: 'function-families', number: '02', title: 'Families of functions & algebra', progress: 38, lessons: 6, status: 'in-progress' },
        { id: 'differentiation', number: '03', title: 'Differentiation & change', progress: 45, lessons: 10, status: 'in-progress' },
      ],
    },
    {
      id: 'unit-4',
      label: 'Unit 4',
      title: 'Integration and probability',
      chapters: [
        { id: 'integration', number: '04', title: 'Anti-differentiation & integration', progress: 8, lessons: 8, status: 'available' },
        { id: 'probability', number: '05', title: 'Probability distributions & inference', progress: 0, lessons: 9, status: 'available' },
      ],
    },
  ],
};

export const differentiationLessons = [
  { id: 'average-rate', number: '13', title: 'From average to instantaneous change', duration: 12, mastery: 100, state: 'mastered' },
  { id: 'derivative-function', number: '14', title: 'Seeing slope everywhere', duration: 14, mastery: 82, state: 'mastered' },
  { id: 'differentiate-families', number: '15', title: 'Differentiate familiar functions', duration: 18, mastery: 64, state: 'complete' },
  { id: 'rules', number: '16', title: 'Product, quotient & chain rules', duration: 22, mastery: 51, state: 'complete' },
  { id: 'tangents', number: '17', title: 'Tangents, normals & local approximation', duration: 17, mastery: 45, state: 'current' },
  { id: 'stationary-points', number: '18', title: 'Stationary points and sign charts', duration: 20, mastery: 0, state: 'available' },
  { id: 'second-derivative', number: '19', title: 'Concavity and inflection', duration: 16, mastery: 0, state: 'available' },
  { id: 'optimisation', number: '20', title: 'Optimisation', duration: 24, mastery: 0, state: 'available' },
  { id: 'motion', number: '21', title: 'Motion through derivatives', duration: 18, mastery: 0, state: 'available' },
  { id: 'unit-synthesis', number: '22', title: 'Unit 3 synthesis', duration: 30, mastery: 0, state: 'available' },
];

export const studentProfile = {
  id: 'student-amelia',
  name: 'Amelia Chen',
  initials: 'AC',
  course: 'VCE Methods 3 & 4',
  mastery: 68,
  weeklyLessons: 4,
  nextAction: 'Complete the tangent-line practice set',
};

export const masterySkills = [
  { name: 'Functions & graphs', independent: 78, guided: 91, trend: '+4' },
  { name: 'Differentiation', independent: 58, guided: 84, trend: '+7' },
  { name: 'Integration', independent: 12, guided: 28, trend: '+2' },
  { name: 'Probability', independent: 0, guided: 0, trend: '—' },
];

export const assignments = [
  { id: 'assignment-1', title: 'Tangents and normals', tutor: 'Ms Patel', due: '22 Jul', progress: 67, status: 'active', items: 6 },
  { id: 'assignment-2', title: 'Derivative rules review', tutor: 'Ms Patel', due: '27 Jul', progress: 0, status: 'upcoming', items: 8 },
  { id: 'assignment-3', title: 'Function transformations', tutor: 'Ms Patel', due: '15 Jul', progress: 100, status: 'complete', items: 5 },
];

export const tutorStudents = [
  { id: 'amelia', name: 'Amelia Chen', initials: 'AC', mastery: 68, activity: 'Today', signal: 'Ready to consolidate tangent lines', tone: 'steady' },
  { id: 'hannah', name: 'Hannah Singh', initials: 'HS', mastery: 76, activity: 'Yesterday', signal: 'Consistent independent progress', tone: 'strong' },
  { id: 'james', name: 'James Wong', initials: 'JW', mastery: 61, activity: '2 days ago', signal: 'Probability review is overdue', tone: 'watch' },
  { id: 'lily', name: 'Lily Carter', initials: 'LC', mastery: 64, activity: 'Today', signal: 'High hint reliance in chain rule', tone: 'watch' },
  { id: 'marco', name: 'Marco Tan', initials: 'MT', mastery: 58, activity: '5 days ago', signal: 'Needs support with composite functions', tone: 'support' },
];

export const tutorAssignments = [
  { id: 'ta-1', title: 'Tangents and normals', group: 'Methods Tuesday', due: '22 Jul', completion: 62, recipients: 5 },
  { id: 'ta-2', title: 'Functions diagnostic', group: 'Methods Tuesday', due: '15 Jul', completion: 100, recipients: 5 },
];

export const adminSummary = {
  reviews: 7,
  disputedQuestions: 2,
  publishedThisWeek: 11,
  curriculumCoverage: 44,
};

export const reviewQueue = [
  { id: 'review-104', kind: 'Lesson', title: 'Stationary points and sign charts', author: 'M. Nguyen', status: 'educator-review', updated: '18 Jul' },
  { id: 'review-105', kind: 'Question set', title: 'Chain rule · Hard variants', author: 'A. Brooks', status: 'math-review', updated: '19 Jul' },
  { id: 'review-106', kind: 'Interactive', title: 'Normal distribution explorer', author: 'J. Roy', status: 'accessibility', updated: '19 Jul' },
];

export const questionBank = [
  { id: 'q-201', code: 'DIF-TAN-014', title: 'Tangent to a cubic at x = 1', skill: 'Differentiation', difficulty: 'Medium', status: 'published', variants: 4, prompt: 'Find f′(1) for f(x) = x² + 3x.', answer: '5', hint: 'Differentiate term by term.', solution: 'f′(x) = 2x + 3, so f′(1) = 5.' },
  { id: 'q-202', code: 'DIF-OPT-008', title: 'Open-top box optimisation', skill: 'Optimisation', difficulty: 'Hard', status: 'review', variants: 3, prompt: 'Find the stationary values of f(x) = x³ − 3x².', answer: '0,2', hint: 'Set the derivative equal to zero.', solution: 'f′(x) = 3x(x − 2), so x = 0 or x = 2.' },
  { id: 'q-203', code: 'FUN-COM-019', title: 'Composite domain reasoning', skill: 'Composite functions', difficulty: 'Very Hard', status: 'draft', variants: 2, prompt: 'If f(x)=2x+1 and g(x)=x², find (g∘f)(1).', answer: '9', hint: 'Evaluate f(1) first.', solution: 'f(1)=3, then g(3)=9.' },
  { id: 'q-204', code: 'PRO-NOR-003', title: 'Interpreting normal parameters', skill: 'Normal distributions', difficulty: 'Easy', status: 'published', variants: 5, prompt: 'For X~N(10, 4²), what is the mean?', answer: '10', hint: 'Read the first parameter.', solution: 'The first parameter is the mean, μ = 10.' },
];

/**
 * Repository boundary for the cheaper implementation model:
 * - Replace each method with an authenticated server/API call.
 * - Return discriminated results: { data, error, status }.
 * - Never hide failed writes behind optimistic UI without rollback.
 * - Keep role checks server-side; UI visibility is not authorization.
 */
export const mockRepositories = {
  curriculum: {
    getCourse: async () => curriculum,
    getChapterLessons: async () => differentiationLessons,
  },
  student: {
    getHome: async () => ({ profile: studentProfile, assignments }),
    getMastery: async () => masterySkills,
  },
  tutor: {
    getStudents: async () => tutorStudents,
    getAssignments: async () => tutorAssignments,
  },
  admin: {
    getReviews: async () => reviewQueue,
    getQuestions: async () => questionBank,
  },
};
