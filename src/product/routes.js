export const productRoutes = {
  auth: ['auth/sign-in', 'auth/create-account', 'onboarding/student', 'onboarding/tutor'],
  student: [
    'student/home', 'student/curriculum', 'student/course/methods-34', 'student/notes',
    'student/chapter/differentiation', 'student/chapter/integration', 'student/chapter/probability', 'student/chapter/function-language', 'student/chapter/function-families', 'student/practice', 'student/practice/session',
    'student/review', 'student/progress', 'student/assignments', 'student/settings',
  ],
  tutor: [
    'tutor/overview', 'tutor/students', 'tutor/group/methods-tuesday',
    'tutor/student/amelia', 'tutor/assignments', 'tutor/assignments/new',
    'tutor/curriculum', 'tutor/settings',
  ],
  admin: [
    'admin/overview', 'admin/curriculum', 'admin/lesson/draft',
    'admin/questions', 'admin/question/new', 'admin/reviews',
    'admin/users', 'admin/settings',
  ],
};

export const allProductRoutes = Object.values(productRoutes).flat();

export function isProductRoute(route) {
  return allProductRoutes.includes(route) || route.startsWith('tutor/student/') || (route.startsWith('tutor/assignments/') && route !== 'tutor/assignments/new') || route.startsWith('student/assignments/');
}

export function roleFromRoute(route) {
  if (route.startsWith('tutor/')) return 'tutor';
  if (route.startsWith('admin/')) return 'admin';
  if (route.startsWith('auth/') || route.startsWith('onboarding/')) return 'auth';
  return 'student';
}

export function normalizeProductRoute(route) {
  if (route === 'dashboard') return 'student/home';
  if (route === 'tutor') return 'tutor/overview';
  return route;
}
