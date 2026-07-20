import React, { useState } from 'react';
import { ArrowRight, BookOpen, GraduationCap } from 'lucide-react';
import { AuthShell, PrimaryButton } from '../components/ProductShell';
import { useProductStore } from '../product-store';

export function AuthRouter({ route, navigate }) {
  if (route === 'auth/create-account') return <AuthPage mode="create" navigate={navigate} />;
  if (route === 'onboarding/student') return <StudentOnboarding navigate={navigate} />;
  if (route === 'onboarding/tutor') return <TutorOnboarding navigate={navigate} />;
  return <AuthPage mode="sign-in" navigate={navigate} />;
}

function AuthPage({ mode, navigate }) {
  const { actions } = useProductStore();
  const creating = mode === 'create';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submitAuth = event => {
    event.preventDefault();
    setError('');
    if (!email.includes('@')) return setError('Enter a valid email address.');
    if (password.length < 8) return setError('Use at least 8 characters for your password.');
    setSubmitting(true);
    actions.authenticate({ email, password, role, create: creating }).then(result => {
      if (result?.error) { setSubmitting(false); setError(result.error); return; }
      // Keep the prototype usable when the optional API is not running.
      const nextRole = result?.data?.role || role;
      if (result?.offline) actions.signIn({ role: nextRole, userId: nextRole === 'tutor' ? 'tutor-sarah' : 'student-amelia' });
      window.setTimeout(() => navigate(creating ? `onboarding/${nextRole}` : nextRole === 'tutor' ? 'tutor/overview' : 'student/home'), 180);
    }).catch(() => { setSubmitting(false); setError('We could not open your workspace. Check your connection and try again.'); });
  };
  return <AuthShell navigate={navigate}><section className="auth-page"><div><p className="product-eyebrow">{creating ? 'CREATE YOUR SPACE' : 'WELCOME BACK'}</p><h1>{creating ? 'Begin with one idea.' : 'Continue where curiosity left off.'}</h1><p>{creating ? 'Start with VCE Mathematical Methods. Your learning evidence stays yours.' : 'Sign in to return to your lessons, practice and progress.'}</p></div><form onSubmit={submitAuth} noValidate>{creating && <label>Workspace<select value={role} onChange={event => setRole(event.target.value)}><option value="student">Student workspace</option><option value="tutor">Tutor workspace</option></select></label>}<label>Email<input type="email" value={email} onChange={event => setEmail(event.target.value)} required placeholder="you@example.com" autoComplete="email" /></label><label>Password<input type="password" value={password} onChange={event => setPassword(event.target.value)} required placeholder="At least 8 characters" autoComplete={creating ? 'new-password' : 'current-password'} /></label>{error && <p className="form-error" role="alert">{error}</p>}<PrimaryButton disabled={submitting}>{submitting ? 'Opening your space…' : creating ? 'Create account' : 'Sign in'} {!submitting && <ArrowRight />}</PrimaryButton><button type="button" className="quiet-link" onClick={() => navigate(creating ? 'auth/sign-in' : 'auth/create-account')}>{creating ? 'Already have an account? Sign in' : 'New to Aurelia? Create an account'}</button></form></section></AuthShell>;
}

function StudentOnboarding({ navigate: navigateOriginal }) {
  const { actions } = useProductStore();
  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState('');
  const [rhythm, setRhythm] = useState('3');
  const finish = () => { actions.completeOnboarding({ role: 'student', course: 'VCE Mathematical Methods 3 & 4', studyYear: 2026, studyScoreGoal: goal ? Number(goal) : null, weeklySessions: Number(rhythm) }); navigateOriginal('student/curriculum'); };
  const navigate = route => route === 'student/curriculum' ? finish() : navigateOriginal(route);
  return <AuthShell navigate={navigate}><section className="onboarding-page"><p className="product-eyebrow">STUDENT SETUP · {step} OF 2</p><h1>{step === 1 ? 'What are you learning?' : 'Shape a gentle rhythm.'}</h1>{step === 1 ? <div className="role-choice selected"><BookOpen /><div><strong>VCE Mathematical Methods</strong><span>Units 3 & 4 · 2026 study year</span></div></div> : <div className="onboarding-fields"><label>Study-score goal <input type="number" min="0" max="50" placeholder="Optional" value={goal} onChange={event => setGoal(event.target.value)} /></label><label>Weekly learning rhythm<select value={rhythm} onChange={event => setRhythm(event.target.value)}><option value="2">About 2 sessions</option><option value="3">About 3 sessions</option><option value="5">About 5 sessions</option></select></label><p>These choices guide recommendations but never lock the curriculum.</p></div>}<footer><PrimaryButton quiet onClick={() => step === 1 ? navigate('auth/create-account') : setStep(1)}>Back</PrimaryButton><PrimaryButton onClick={() => step === 1 ? setStep(2) : navigate('student/curriculum')}>{step === 1 ? 'Continue' : 'Enter the curriculum'} <ArrowRight /></PrimaryButton></footer></section></AuthShell>;
}

function TutorOnboarding({ navigate: navigateOriginal }) {
  const { actions } = useProductStore();
  const [groupName, setGroupName] = useState('Methods Tuesday');
  const finish = () => { actions.completeOnboarding({ role: 'tutor', group: groupName.trim() || 'Methods Tuesday', course: 'VCE Mathematical Methods 3 & 4' }); navigateOriginal('tutor/group/methods-tuesday'); };
  const navigate = route => route === 'tutor/group/methods-tuesday' ? finish() : navigateOriginal(route);
  return <AuthShell navigate={navigate}><section className="onboarding-page"><p className="product-eyebrow">TUTOR SETUP</p><h1>Create your first learning group.</h1><div className="role-choice selected"><GraduationCap /><div><strong>{groupName || 'Methods Tuesday'}</strong><span>VCE Mathematical Methods · small group</span></div></div><div className="onboarding-fields"><label>Group name<input value={groupName} onChange={event => setGroupName(event.target.value)} /></label><label>Course<select><option>VCE Mathematical Methods 3 & 4</option></select></label><p>Students join through a short code and must accept the learning-data permissions before you can see progress.</p></div><footer><PrimaryButton disabled={!groupName.trim()} onClick={() => navigate('tutor/group/methods-tuesday')}>Create group <ArrowRight /></PrimaryButton></footer></section></AuthShell>;
}
