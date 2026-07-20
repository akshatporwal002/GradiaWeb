import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const port = 8799;
const dataDir = await mkdtemp(resolve(tmpdir(), 'aurelia-api-'));
const child = spawn(process.execPath, ['server/index.mjs'], { cwd: root, env: { ...process.env, PORT: String(port), AURELIA_DATA_DIR: dataDir }, stdio: 'ignore' });
const base = `http://127.0.0.1:${port}/api`;

async function request(path, options = {}) {
  const response = await fetch(`${base}${path}`, options);
  const payload = await response.json().catch(() => ({}));
  return { response, payload };
}

async function waitForApi() {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try { const result = await request('/health'); if (result.response.ok) return; } catch {}
    await new Promise(resolveDelay => setTimeout(resolveDelay, 100));
  }
  throw new Error('API did not start');
}

try {
  await waitForApi();
  const email = `smoke-${Date.now()}@example.com`;
  const credentials = JSON.stringify({ email, password: 'correct-horse' });
  const registered = await request('/auth/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: credentials });
  assert.equal(registered.response.status, 201);
  const tutorEmail = `tutor-${Date.now()}@example.com`;
  const registeredTutor = await request('/auth/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: tutorEmail, password: 'correct-horse', role: 'tutor' }) });
  assert.equal(registeredTutor.response.status, 201);
  assert.equal(registeredTutor.payload.data.role, 'tutor');
  const token = registered.payload.data.token;
  const auth = { authorization: `Bearer ${token}` };
  const tutorLogin = await request('/auth/sign-in', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ userId: 'tutor-sarah', role: 'tutor' }) });
  const tutorAuth = { authorization: `Bearer ${tutorLogin.payload.data.token}` };
  const adminLogin = await request('/auth/sign-in', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ userId: 'admin-maya', role: 'admin' }) });
  const adminAuth = { authorization: `Bearer ${adminLogin.payload.data.token}` };
  const users = await request('/admin/users', { headers: adminAuth });
  assert.equal(users.response.status, 200);
  assert.ok(users.payload.data.every(user => !('hash' in user) && !('salt' in user)));
  const tutorStudents = await request('/tutor/students', { headers: tutorAuth });
  assert.equal(tutorStudents.response.status, 200);
  assert.ok(tutorStudents.payload.data.some(student => student.id === 'amelia'));

  const unauthorized = await request('/state');
  assert.equal(unauthorized.response.status, 401);
  const state = await request('/state', { headers: auth });
  assert.equal(state.response.status, 200);
  assert.ok((state.payload.data.questionBank || []).every(question => question.status === 'published'));
  assert.equal('reviewQueue' in state.payload.data, false);
  assert.equal('questionDrafts' in state.payload.data, false);
  const profileUpdate = await request('/events', { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ type: 'profile.updated', payload: { name: 'Smoke Student', initials: 'SS' } }) });
  assert.equal(profileUpdate.response.status, 200);
  assert.equal(profileUpdate.payload.data.session.profile.name, 'Smoke Student');
  const lessonProgress = await request('/events', { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ type: 'lesson.progressed', payload: { lessonId: 'tangents', patch: { stage: 3, answers: { one: '7' }, completed: false } } }) });
  assert.equal(lessonProgress.response.status, 200);
  assert.equal(lessonProgress.payload.data.lessonProgress.tangents.stage, 3);
  assert.equal(lessonProgress.payload.data.lessonProgress.tangents.answers.one, '7');
  const note = await request('/events', { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ type: 'note.saved', payload: { note: { id: 'note-smoke', title: 'Private thought', body: 'Only the student should see this.' } } }) });
  assert.equal(note.response.status, 200);
  assert.ok(note.payload.data.notes.some(item => item.id === 'note-smoke'));
  const tutorState = await request('/state', { headers: tutorAuth });
  assert.ok(!('notes' in tutorState.payload.data));
  const onboarding = await request('/events', { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ type: 'onboarding.completed', payload: { values: { studyScoreGoal: 40, weeklySessions: 3 } } }) });
  assert.equal(onboarding.response.status, 200);
  assert.equal(onboarding.payload.data.session.onboarding.studyScoreGoal, 40);

  const forbiddenAssignment = await request('/events', { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ type: 'assignment.created', payload: { title: 'Not allowed' } }) });
  assert.equal(forbiddenAssignment.response.status, 403);

  const joined = await request('/events', { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ type: 'group.joined', payload: { code: 'AU-4827' } }) });
  assert.equal(joined.response.status, 200);
  assert.equal(joined.payload.data.groups.length, 1);
  assert.equal(joined.payload.data.groups[0].membershipStatus, 'pending-consent');
  const consent = await request('/events', { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ type: 'group.consent.accepted', payload: { groupId: joined.payload.data.groups[0].id, consentVersion: 'v1' } }) });
  assert.equal(consent.response.status, 200);
  assert.equal(consent.payload.data.groups[0].membershipStatus, 'active');

  const assignment = await request('/events', { method: 'POST', headers: { ...tutorAuth, 'content-type': 'application/json' }, body: JSON.stringify({ type: 'assignment.created', payload: { title: 'Smoke shared assignment', eventId: `assignment-${Date.now()}`, recipientIds: [registered.payload.data.userId] } }) });
  assert.equal(assignment.response.status, 200);
  const studentAfterAssignment = await request('/state', { headers: auth });
  assert.ok(studentAfterAssignment.payload.data.assignments.some(item => item.title === 'Smoke shared assignment'));
  const tutorAfterAssignment = await request('/state', { headers: tutorAuth });
  assert.ok(tutorAfterAssignment.payload.data.tutorAssignments.some(item => item.title === 'Smoke shared assignment' && item.recipientIds.includes(registered.payload.data.userId)));
  const attempt = await request('/events', { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ type: 'attempt.recorded', payload: { questionId: 'q-smoke', attemptKey: `smoke-${Date.now()}`, skill: 'Differentiation', correct: true, answer: '7' } }) });
  assert.equal(attempt.response.status, 200);
  const tutorAfterAttempt = await request('/state', { headers: tutorAuth });
  const sharedAssignment = tutorAfterAttempt.payload.data.tutorAssignments.find(item => item.title === 'Smoke shared assignment');
  assert.ok(sharedAssignment && sharedAssignment.completion > 0);

  const draft = { title: 'Smoke published question', prompt: 'Find the tangent.', answer: 'y=x', difficulty: 'Medium', skill: 'Tangent equations' };
  const submitted = await request('/events', { method: 'POST', headers: { ...adminAuth, 'content-type': 'application/json' }, body: JSON.stringify({ type: 'question.review.submitted', payload: { draft } }) });
  const review = submitted.payload.data.reviewQueue.find(item => item.title === draft.title);
  const approved = await request('/events', { method: 'POST', headers: { ...adminAuth, 'content-type': 'application/json' }, body: JSON.stringify({ type: 'review.status.updated', payload: { id: review.id, status: 'approved' } }) });
  assert.ok(approved.payload.data.questionBank.some(item => item.sourceReviewId === review.id));

  const wholeState = await request('/state', { method: 'PUT', headers: { ...auth, 'content-type': 'application/json' }, body: '{}' });
  assert.equal(wholeState.response.status, 405);
  const signedOut = await request('/auth/sign-out', { method: 'POST', headers: auth });
  assert.equal(signedOut.response.status, 200);
  const revokedState = await request('/state', { headers: auth });
  assert.equal(revokedState.response.status, 401);
  console.log('Aurelia API smoke test passed');
} finally {
  child.kill();
  await rm(dataDir, { recursive: true, force: true });
}
