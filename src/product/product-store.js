import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { assignments as seedAssignments, masterySkills as seedMastery, questionBank as seedQuestionBank, reviewQueue as seedReviews, tutorAssignments as seedTutorAssignments } from './product-model';

// Local-only persistence adapter for the functional prototype. Replace this module
// with authenticated server repositories (Supabase/Postgres) before production use.
const STORAGE_KEY = 'aurelia-dev-product-state-v1';
const OUTBOX_KEY = 'aurelia-dev-event-outbox-v1';
const API_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || 'http://127.0.0.1:8787/api';

const initialState = () => ({
  schemaVersion: 1,
  // Seeded signed-in demo session keeps the prototype immediately explorable.
  // Calling signOut() exercises the same protected-route boundary used in production.
  session: { userId: 'student-amelia', role: 'student', signedIn: true },
  masterySkills: seedMastery,
  assignments: seedAssignments,
  tutorAssignments: seedTutorAssignments,
  tutorStudents: [],
  tutorStudentsLoaded: false,
  practiceAttempts: [],
  lessonProgress: { tangents: { stage: 1, completed: false } },
  lessonDrafts: {},
  reviewQueue: seedReviews,
  questionBank: seedQuestionBank,
  questionDrafts: {},
  users: [],
  preferences: { digest: true, reducedMotion: false, tutorSharing: true },
  groups: [],
  notes: [],
});

function readOutbox() {
  if (typeof window === 'undefined') return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(OUTBOX_KEY) || '[]');
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}

function queueEvent(event) {
  if (typeof window === 'undefined') return;
  const current = readOutbox();
  const key = event?.payload?.attemptKey || event?.payload?.id || `${event?.type}:${JSON.stringify(event?.payload || {})}`;
  if (current.some(item => item.key === key)) return;
  window.localStorage.setItem(OUTBOX_KEY, JSON.stringify([...current, { key, event, queuedAt: new Date().toISOString() }].slice(-100)));
}

async function flushOutbox(session) {
  if (typeof window === 'undefined' || typeof fetch === 'undefined' || !session?.token) return;
  const queued = readOutbox();
  if (!queued.length) return;
  const remaining = [];
  for (const item of queued) {
    try {
      const response = await fetch(`${API_URL}/events`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${session.token}` },
        body: JSON.stringify(item.event),
      });
      if (!response.ok) remaining.push(item);
    } catch { remaining.push(item); }
  }
  window.localStorage.setItem(OUTBOX_KEY, JSON.stringify(remaining));
}

function readState() {
  if (typeof window === 'undefined') return initialState();
  try {
    const seed = initialState();
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      ...seed,
      ...saved,
      schemaVersion: 1,
      session: { ...seed.session, ...(saved.session || {}) },
      lessonProgress: { ...seed.lessonProgress, ...(saved.lessonProgress || {}) },
      lessonDrafts: saved.lessonDrafts && typeof saved.lessonDrafts === 'object' ? saved.lessonDrafts : {},
      masterySkills: Array.isArray(saved.masterySkills) ? saved.masterySkills : seed.masterySkills,
      assignments: Array.isArray(saved.assignments) ? saved.assignments : seed.assignments,
      tutorAssignments: Array.isArray(saved.tutorAssignments) ? saved.tutorAssignments : seed.tutorAssignments,
      tutorStudents: Array.isArray(saved.tutorStudents) ? saved.tutorStudents : [],
      tutorStudentsLoaded: saved.tutorStudentsLoaded === true,
      practiceAttempts: Array.isArray(saved.practiceAttempts) ? saved.practiceAttempts : [],
      reviewQueue: Array.isArray(saved.reviewQueue) ? saved.reviewQueue : seed.reviewQueue,
      questionBank: Array.isArray(saved.questionBank) ? saved.questionBank : seed.questionBank,
      questionDrafts: saved.questionDrafts && typeof saved.questionDrafts === 'object' ? saved.questionDrafts : {},
      users: Array.isArray(saved.users) ? saved.users : [],
      preferences: { ...seed.preferences, ...(saved.preferences || {}) },
      groups: Array.isArray(saved.groups) ? saved.groups : [],
      notes: Array.isArray(saved.notes) ? saved.notes : [],
    };
  } catch { return initialState(); }
}
function persist(next) {
  if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

function syncRemoteEvent(session, event) {
  if (typeof window === 'undefined' || typeof fetch === 'undefined' || !session?.signedIn || !session.token) return;
  fetch(`${API_URL}/events`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-aurelia-user': session.userId,
      'x-aurelia-role': session.role,
      authorization: `Bearer ${session.token}`,
    },
    body: JSON.stringify(event),
    keepalive: true,
  }).then(response => { if (!response.ok) queueEvent(event); }).catch(() => queueEvent(event));
}

function revokeRemote(session) {
  if (typeof window === 'undefined' || typeof fetch === 'undefined' || !session?.token) return;
  fetch(`${API_URL}/auth/sign-out`, { method: 'POST', headers: { authorization: `Bearer ${session.token}` }, keepalive: true }).catch(() => {});
}

export function getDevProductSnapshot() { return readState(); }
export function resetDevProductState() { return persist(initialState()); }
export function saveDevLessonProgress(lessonId, patch) {
  const next = readState();
  next.lessonProgress = { ...next.lessonProgress, [lessonId]: { ...(next.lessonProgress[lessonId] || {}), ...patch } };
  syncRemoteEvent(next.session, { type: 'lesson.progressed', payload: { lessonId, patch } }, next);
  return persist(next);
}

export function createDevActions(setState) {
  const commit = (updater, event) => setState(previous => {
    const next = persist(typeof updater === 'function' ? updater(previous) : updater);
    if (event) syncRemoteEvent(next.session, event);
    return next;
  });
  return {
    signIn: ({ role = 'student', userId } = {}) => {
      const chosenUser = userId || (role === 'student' ? 'student-amelia' : role === 'tutor' ? 'tutor-sarah' : 'admin-maya');
      commit(state => ({ ...state, session: { userId: chosenUser, role, signedIn: true, token: '' } }));
      if (typeof window !== 'undefined' && typeof fetch !== 'undefined') fetch(`${API_URL}/auth/sign-in`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ userId: chosenUser, role }) }).then(response => response.ok ? response.json() : null).then(payload => { if (payload?.data?.token) setState(previous => persist({ ...previous, session: { ...previous.session, ...payload.data } })); }).catch(() => {});
    },
    signOut: () => commit(state => { revokeRemote(state.session); return { ...state, session: { ...state.session, signedIn: false, token: '' } }; }),
    authenticate: async ({ email, password, role = 'student', create = false } = {}) => {
      if (typeof window === 'undefined' || typeof fetch === 'undefined') return { offline: true };
      try {
        const response = await fetch(`${API_URL}/auth/${create ? 'register' : 'sign-in'}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password, ...(create ? { role } : {}) }) });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) return { error: payload.error || 'Unable to authenticate right now.' };
        if (payload.data) setState(previous => persist({ ...previous, session: { ...previous.session, ...payload.data } }));
        return { ok: true, data: payload.data };
      } catch { return { offline: true }; }
    },
    loadAdminUsers: async () => {
      const session = readState().session;
      if (typeof window === 'undefined' || typeof fetch === 'undefined' || !session?.token) return { offline: true };
      try {
        const response = await fetch(`${API_URL}/admin/users`, { headers: { authorization: `Bearer ${session.token}` } });
        const payload = response.ok ? await response.json() : null;
        if (payload?.data) setState(previous => persist({ ...previous, users: payload.data }));
        return { ok: response.ok };
      } catch { return { offline: true }; }
    },
    loadTutorStudents: async () => {
      const session = readState().session;
      if (typeof window === 'undefined' || typeof fetch === 'undefined' || !session?.token) return { offline: true };
      try {
        const response = await fetch(`${API_URL}/tutor/students`, { headers: { authorization: `Bearer ${session.token}` } });
        const payload = response.ok ? await response.json() : null;
        if (payload?.data) setState(previous => persist({ ...previous, tutorStudents: payload.data, tutorStudentsLoaded: true }));
        return { ok: response.ok };
      } catch { return { offline: true }; }
    },
    completeOnboarding: values => commit(state => ({ ...state, session: { ...state.session, signedIn: true, onboarding: values } }), { type: 'onboarding.completed', payload: { values } }),
    joinGroup: code => commit(state => ({ ...state, groups: [...(state.groups || []).filter(item => item.code !== code), { id: `invite-${code}`, code, name: 'Connected tutor group', course: 'VCE Mathematical Methods 3 & 4', membershipStatus: 'pending-consent' }] }), { type: 'group.joined', payload: { code } }),
    acceptGroupConsent: groupId => commit(state => ({ ...state, groups: (state.groups || []).map(item => item.id === groupId ? { ...item, membershipStatus: 'active', consentVersion: 'v1' } : item) }), { type: 'group.consent.accepted', payload: { groupId, consentVersion: 'v1' } }),
    updatePreferences: patch => commit(state => ({ ...state, preferences: { ...state.preferences, ...patch } }), { type: 'preferences.updated', payload: patch }),
    updateProfile: patch => commit(state => ({ ...state, session: { ...state.session, profile: { ...(state.session.profile || {}), ...patch } } }), { type: 'profile.updated', payload: patch }),
    saveQuestionDraft: (id, patch) => commit(state => ({ ...state, questionDrafts: { ...state.questionDrafts, [id]: { ...(state.questionDrafts[id] || {}), ...patch } } }), { type: 'question.draft.saved', payload: { id, patch } }),
    submitQuestionReview: draft => commit(state => ({ ...state, reviewQueue: [{ id: `review-${Date.now()}`, kind: 'Question', title: draft.title || 'Untitled question', author: state.session.userId || 'Admin', status: 'math-review', updated: 'Just now', draft }, ...state.reviewQueue] }), { type: 'question.review.submitted', payload: { draft } }),
    submitLessonReview: (lessonId, draft) => commit(state => ({ ...state, reviewQueue: [{ id: `review-${Date.now()}`, kind: 'Lesson', title: draft.title || 'Untitled lesson', author: state.session.userId || 'Admin', status: 'math-review', updated: 'Just now', lessonId, draft }, ...state.reviewQueue] }), { type: 'lesson.review.submitted', payload: { lessonId, draft } }),
    saveLessonProgress: (lessonId, patch) => commit(state => ({ ...state, lessonProgress: { ...state.lessonProgress, [lessonId]: { ...(state.lessonProgress[lessonId] || {}), ...patch } } }), { type: 'lesson.progressed', payload: { lessonId, patch } }),
    saveLessonDraft: (lessonId, blockId, patch) => commit(state => ({ ...state, lessonDrafts: { ...state.lessonDrafts, [lessonId]: { ...(state.lessonDrafts[lessonId] || {}), [blockId]: { ...((state.lessonDrafts[lessonId] || {})[blockId] || {}), ...patch } } } }), { type: 'lesson.block.saved', payload: { lessonId, blockId, patch } }),
    saveNote: note => commit(state => ({ ...state, notes: [{ id: note.id || `note-${Date.now()}`, title: note.title || 'Untitled note', body: note.body || '', updatedAt: new Date().toISOString() }, ...(state.notes || []).filter(item => item.id !== note.id)] }), { type: 'note.saved', payload: { note } }),
    deleteNote: id => commit(state => ({ ...state, notes: (state.notes || []).filter(note => note.id !== id) }), { type: 'note.deleted', payload: { id } }),
    recordAttempt: ({ questionId, skill = 'Derivative at a point', correct, hinted = false, answer = '', attemptKey }) => commit(state => {
      if (attemptKey && state.practiceAttempts.some(item => item.attemptKey === attemptKey)) return state;
      const attempt = { id: `attempt-${Date.now()}`, attemptKey, questionId, skill, correct, hinted, answer, createdAt: new Date().toISOString() };
      const masterySkills = state.masterySkills.map(item => item.name === skill ? { ...item, independent: Math.max(0, Math.min(100, item.independent + (correct && !hinted ? 4 : correct ? 1 : 0))), trend: correct ? 'improving' : item.trend } : item);
      const assignments = state.assignments.map(item => item.status === 'active' ? { ...item, progress: Math.min(100, item.progress + (correct ? 5 : 1)), status: Math.min(100, item.progress + (correct ? 5 : 1)) >= 100 ? 'complete' : item.status } : item);
      return { ...state, practiceAttempts: [...state.practiceAttempts, attempt], masterySkills, assignments };
    }, { type: 'attempt.recorded', payload: { questionId, skill, correct, hinted, answer, attemptKey } }),
    createAssignment: input => commit(state => ({ ...state, tutorAssignments: [{ id: `assignment-${Date.now()}`, title: input.title || 'New learning assignment', group: input.group || 'Methods Tuesday', due: input.due || '27 Jul', recipients: input.recipients || 5, recipientIds: input.recipientIds || [], contentId: input.contentId || null, completion: 0 }, ...state.tutorAssignments] }), { type: 'assignment.created', payload: { ...input, eventId: `assignment-event-${Date.now()}` } }),
    updateReviewStatus: (id, status) => commit(state => {
      const review = state.reviewQueue.find(item => item.id === id);
      const next = { ...state, reviewQueue: state.reviewQueue.map(item => item.id === id ? { ...item, status } : item) };
      if (review && ['approved', 'published'].includes(status) && review.draft && !review.publishedQuestionId) {
        const question = { id: `q-${Date.now()}`, code: `GEN-${Date.now().toString().slice(-6)}`, title: review.draft.title || review.title, skill: review.draft.skill || 'General', difficulty: review.draft.difficulty || 'Medium', status: 'published', variants: 1, prompt: review.draft.prompt || '', answer: review.draft.answer || '', hint: review.draft.hint || '', solution: review.draft.solution || '', sourceReviewId: review.id };
        next.questionBank = [question, ...state.questionBank];
        next.reviewQueue = next.reviewQueue.map(item => item.id === id ? { ...item, publishedQuestionId: question.id } : item);
      }
      return next;
    }, { type: 'review.status.updated', payload: { id, status } }),
  };
}

const ProductStoreContext = createContext(null);
export function ProductStoreProvider({ children }) {
  const [snapshot, setSnapshot] = useState(readState);
  const [hydrating, setHydrating] = useState(false);
  const actions = useMemo(() => createDevActions(setSnapshot), []);
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const sync = event => { if (event.key === STORAGE_KEY) setSnapshot(readState()); };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [snapshot.session?.signedIn, snapshot.session?.userId, snapshot.session?.role, snapshot.session?.token]);
  useEffect(() => {
    if (typeof window === 'undefined' || typeof fetch === 'undefined') return undefined;
    let cancelled = false;
    const session = snapshot.session || {};
    if (!session.signedIn || !session.userId || !session.role) { setHydrating(false); return undefined; }
    setHydrating(true);
    const hydrate = async () => {
      let token = session.token;
      if (!token) {
        try {
          const auth = await fetch(`${API_URL}/auth/sign-in`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ userId: session.userId, role: session.role }) });
          const payload = auth.ok ? await auth.json() : null;
          token = payload?.data?.token || '';
          if (token && !cancelled) setSnapshot(previous => persist({ ...previous, session: { ...previous.session, token } }));
        } catch { setHydrating(false); return; }
      }
      if (!token || cancelled) { if (!cancelled) setHydrating(false); return; }
      try {
        await flushOutbox({ ...session, token });
        const response = await fetch(`${API_URL}/state`, { headers: { 'x-aurelia-user': session.userId, 'x-aurelia-role': session.role, authorization: `Bearer ${token}` } });
        const payload = response.ok ? await response.json() : null;
        if (!cancelled && payload?.data?.schemaVersion === 1) setSnapshot(previous => persist({ ...payload.data, session: { ...payload.data.session, token } }));
      } catch { /* API is optional during local development. */ }
      finally { if (!cancelled) setHydrating(false); }
    };
    hydrate();
    return () => { cancelled = true; };
  }, [snapshot.session?.signedIn, snapshot.session?.userId, snapshot.session?.role, snapshot.session?.token]);
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const retry = () => { flushOutbox(snapshot.session); };
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, [snapshot.session]);
  const value = useMemo(() => ({ snapshot, actions, hydrating, reset: () => setSnapshot(resetDevProductState()) }), [snapshot, actions, hydrating]);
  return React.createElement(ProductStoreContext.Provider, { value }, children);
}
export function useProductStore() {
  const value = useContext(ProductStoreContext);
  if (!value) throw new Error('useProductStore must be used inside ProductStoreProvider');
  return value;
}
