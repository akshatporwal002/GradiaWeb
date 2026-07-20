import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHmac, timingSafeEqual, randomBytes, scryptSync } from 'node:crypto';
import { assignments, masterySkills, questionBank, reviewQueue, tutorAssignments } from '../src/product/product-model.js';

const root = dirname(fileURLToPath(import.meta.url));
const dataRoot = resolve(process.env.AURELIA_DATA_DIR || resolve(root, 'data'));
const dataFile = resolve(dataRoot, 'product-state.json');
const usersDir = resolve(dataRoot, 'users');
const authFile = resolve(dataRoot, 'auth-users.json');
const sharedFile = resolve(dataRoot, 'shared-learning.json');
const port = Number(process.env.PORT || 8787);
const tokenSecret = process.env.AURELIA_SESSION_SECRET || 'aurelia-local-development-secret-change-me';
if (process.env.NODE_ENV === 'production' && tokenSecret === 'aurelia-local-development-secret-change-me') {
  throw new Error('AURELIA_SESSION_SECRET must be configured before starting Aurelia in production');
}
const allowedOrigin = process.env.AURELIA_ALLOWED_ORIGIN || '*';
const revokedTokens = new Set();

const demoUsers = {
  'student-amelia': 'student',
  'tutor-sarah': 'tutor',
  'admin-maya': 'admin',
};
const demoProfiles = {
  'student-amelia': { name: 'Amelia Chen', initials: 'AC' },
  'tutor-sarah': { name: 'Sarah Patel', initials: 'SP' },
  'admin-maya': { name: 'Maya Nguyen', initials: 'MN' },
};
const validRoles = new Set(['student', 'tutor', 'admin']);

const seed = {
  schemaVersion: 1,
  session: { userId: 'student-amelia', role: 'student', signedIn: false },
  masterySkills,
  assignments,
  tutorAssignments,
  practiceAttempts: [],
  lessonProgress: { tangents: { stage: 1, completed: false } },
  lessonDrafts: {},
  reviewQueue,
  questionBank,
  questionDrafts: {},
  notes: [],
  preferences: { digest: true, reducedMotion: false, tutorSharing: true },
  groups: [],
};

async function readState() {
  try { return JSON.parse(await readFile(dataFile, 'utf8')); }
  catch { await writeState(seed); return structuredClone(seed); }
}

function userStateFile(userId) {
  if (!/^[a-z0-9-]+$/i.test(userId)) throw new Error('Invalid user id');
  return resolve(usersDir, `${userId}.json`);
}

async function readUserState(userId, role) {
  const file = userStateFile(userId);
  const authUsers = await readAuthUsers();
  const profile = authUsers[Object.keys(authUsers).find(email => authUsers[email].userId === userId)]?.profile || demoProfiles[userId];
  let state;
  try {
    const saved = JSON.parse(await readFile(file, 'utf8'));
    state = { ...structuredClone(seed), ...saved, session: { userId, role, signedIn: true, ...(profile ? { profile } : {}), ...(saved.session?.profile ? { profile: saved.session.profile } : {}), ...(saved.session?.onboarding ? { onboarding: saved.session.onboarding } : {}) } };
  } catch {
    state = { ...structuredClone(seed), session: { userId, role, signedIn: true, ...(profile ? { profile } : {}) } };
  }
  if (role === 'student') {
    const shared = await readSharedLearning();
    const assigned = (shared.assignments || []).filter(item => !Array.isArray(item.recipientIds) || item.recipientIds.length === 0 || item.recipientIds.includes(userId)).map(item => ({ ...item, status: item.statusByUser?.[userId] || item.status || 'upcoming', progress: item.progressByUser?.[userId] ?? item.progress ?? 0 }));
    const ids = new Set(assigned.map(item => item.id));
    state.assignments = [...assigned, ...(state.assignments || []).filter(item => !ids.has(item.id))];
  }
  if (role === 'tutor') {
    const shared = await readSharedLearning();
    const tutorAssignments = (shared.assignments || []).filter(item => item.tutor === userId).map(item => {
      const recipients = Array.isArray(item.recipientIds) && item.recipientIds.length ? item.recipientIds : (shared.groups || []).filter(group => group.tutor === userId).flatMap(group => (group.members || []).map(member => typeof member === 'string' ? member : member.userId));
      const progressValues = recipients.map(memberId => item.progressByUser?.[memberId] ?? 0);
      const completion = progressValues.length ? Math.round(progressValues.reduce((sum, value) => sum + Number(value || 0), 0) / progressValues.length) : Number(item.completion || 0);
      return { ...item, completion };
    });
    state.tutorAssignments = [...tutorAssignments, ...(state.tutorAssignments || []).filter(item => !(shared.assignments || []).some(sharedItem => sharedItem.id === item.id))];
  }
  if (role === 'student') state.questionBank = (state.questionBank || []).filter(item => item.status === 'published');
  if (role !== 'admin') {
    delete state.questionDrafts;
    delete state.reviewQueue;
    delete state.adminSummary;
  }
  if (role !== 'student') delete state.notes;
  return state;
}

function authorize(req) {
  const value = String(req.headers.authorization || '');
  if (!value.startsWith('Bearer ')) return null;
  const token = value.slice(7);
  if (revokedTokens.has(token)) return null;
  const [encoded, signature] = token.split('.');
  if (!encoded || !signature) return null;
  const expected = createHmac('sha256', tokenSecret).update(encoded).digest('base64url');
  try {
    if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  } catch { return null; }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload.userId || !validRoles.has(payload.role) || payload.exp < Date.now()) return null;
    return { userId: payload.userId, role: payload.role };
  } catch { return null; }
}

function issueToken(userId, role) {
  const encoded = Buffer.from(JSON.stringify({ userId, role, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 })).toString('base64url');
  const signature = createHmac('sha256', tokenSecret).update(encoded).digest('base64url');
  return `${encoded}.${signature}`;
}

async function readAuthUsers() {
  try { return JSON.parse(await readFile(authFile, 'utf8')); }
  catch { return {}; }
}

async function readSharedLearning() {
  const defaults = { assignments: [], groups: [{ id: 'methods-tuesday', code: 'AU-4827', name: 'Methods Tuesday', course: 'VCE Mathematical Methods 3 & 4', tutor: 'tutor-sarah', members: [{ userId: 'student-amelia', status: 'active', consentVersion: 'v1' }] }] };
  try {
    const saved = JSON.parse(await readFile(sharedFile, 'utf8'));
    return { ...defaults, ...saved, groups: saved.groups?.length ? saved.groups : defaults.groups };
  } catch { return defaults; }
}

async function writeSharedLearning(next) {
  await mkdir(dirname(sharedFile), { recursive: true });
  await writeFile(sharedFile, JSON.stringify(next, null, 2), 'utf8');
  return next;
}

async function readTutorStudents(tutorUserId) {
  const shared = await readSharedLearning();
  const groups = (shared.groups || []).filter(group => group.tutor === tutorUserId);
  const members = groups.flatMap(group => (group.members || []).map(member => ({ group, member: typeof member === 'string' ? { userId: member, status: 'active' } : member })))
    .filter(({ member }) => member.status === 'active');
  const authUsers = await readAuthUsers();
  const authById = Object.fromEntries(Object.values(authUsers).map(record => [record.userId, record]));
  const unique = new Map();
  for (const { group, member } of members) {
    if (unique.has(member.userId)) continue;
    const state = await readUserState(member.userId, 'student');
    const attempts = state.practiceAttempts || [];
    const mastery = state.masterySkills || [];
    const independent = mastery.length ? Math.round(mastery.reduce((sum, skill) => sum + Number(skill.independent || 0), 0) / mastery.length) : 0;
    const guided = mastery.length ? Math.round(mastery.reduce((sum, skill) => sum + Number(skill.guided || 0), 0) / mastery.length) : 0;
    const lastAttempt = attempts.reduce((latest, item) => item.createdAt > latest ? item.createdAt : latest, '');
    const profile = authById[member.userId]?.profile || demoProfiles[member.userId] || { name: member.userId, initials: member.userId.slice(-2).toUpperCase() };
    unique.set(member.userId, { id: member.userId === 'student-amelia' ? 'amelia' : member.userId, userId: member.userId, name: profile.name, initials: profile.initials, mastery: independent, guided, activity: lastAttempt ? new Date(lastAttempt).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' }) : 'Not yet active', signal: independent < 50 ? 'Needs an independent check' : 'Learning steadily', tone: independent < 50 ? 'support' : 'watch', groupId: group.id });
  }
  return [...unique.values()];
}

async function writeAuthUsers(users) {
  await mkdir(dirname(authFile), { recursive: true });
  await writeFile(authFile, JSON.stringify(users, null, 2), 'utf8');
  return users;
}

function passwordDigest(password, salt = randomBytes(16).toString('hex')) {
  return { salt, hash: scryptSync(password, salt, 64).toString('hex') };
}

function passwordMatches(password, record) {
  try {
    const candidate = Buffer.from(scryptSync(password, record.salt, 64).toString('hex'), 'utf8');
    const expected = Buffer.from(record.hash, 'utf8');
    return candidate.length === expected.length && timingSafeEqual(candidate, expected);
  } catch { return false; }
}

async function writeState(next) {
  await mkdir(dirname(dataFile), { recursive: true });
  await writeFile(dataFile, JSON.stringify(next, null, 2), 'utf8');
  return next;
}

async function writeUserState(user, next) {
  await mkdir(usersDir, { recursive: true });
  const session = { userId: user.userId, role: user.role, signedIn: true, ...(next.session?.profile ? { profile: next.session.profile } : {}), ...(next.session?.onboarding ? { onboarding: next.session.onboarding } : {}) };
  await writeFile(userStateFile(user.userId), JSON.stringify({ ...next, session }, null, 2), 'utf8');
  return { ...next, session };
}

function applyEvent(state, event) {
  const payload = event?.payload || {};
  const next = structuredClone(state);
  switch (event?.type) {
    case 'onboarding.completed':
      next.session = { ...next.session, onboarding: payload.values || {} };
      break;
    case 'group.joined':
      next.groups = [...(next.groups || []).filter(item => item.id !== payload.group?.id), payload.group ? { ...payload.group, membershipStatus: 'pending-consent' } : null].filter(Boolean);
      break;
    case 'group.consent.accepted':
      next.groups = (next.groups || []).map(item => item.id === payload.groupId ? { ...item, membershipStatus: 'active', consentVersion: payload.consentVersion || 'v1' } : item);
      break;
    case 'preferences.updated':
      next.preferences = { ...next.preferences, ...payload };
      break;
    case 'profile.updated':
      next.session = { ...next.session, profile: { ...(next.session?.profile || {}), ...payload } };
      break;
    case 'lesson.progressed':
      next.lessonProgress = { ...next.lessonProgress, [payload.lessonId]: { ...(next.lessonProgress?.[payload.lessonId] || {}), ...payload.patch } };
      break;
    case 'lesson.block.saved':
      next.lessonDrafts = { ...next.lessonDrafts, [payload.lessonId]: { ...(next.lessonDrafts?.[payload.lessonId] || {}), [payload.blockId]: { ...((next.lessonDrafts?.[payload.lessonId] || {})[payload.blockId] || {}), ...(payload.patch || {}) } } };
      break;
    case 'question.draft.saved':
      next.questionDrafts = { ...next.questionDrafts, [payload.id]: { ...(next.questionDrafts?.[payload.id] || {}), ...payload.patch } };
      break;
    case 'note.saved':
      next.notes = [{ id: payload.note?.id || `note-${Date.now()}`, title: payload.note?.title || 'Untitled note', body: payload.note?.body || '', updatedAt: new Date().toISOString() }, ...(next.notes || []).filter(note => note.id !== payload.note?.id)];
      break;
    case 'note.deleted':
      next.notes = (next.notes || []).filter(note => note.id !== payload.id);
      break;
    case 'question.review.submitted':
      next.reviewQueue = [{ id: `review-${Date.now()}`, kind: 'Question', title: payload.draft?.title || 'Untitled question', author: next.session.userId, status: 'math-review', updated: 'Just now', draft: payload.draft || null }, ...(next.reviewQueue || [])];
      break;
    case 'lesson.review.submitted':
      next.reviewQueue = [{ id: `review-${Date.now()}`, kind: 'Lesson', title: payload.draft?.title || 'Untitled lesson', author: next.session.userId, status: 'math-review', updated: 'Just now', lessonId: payload.lessonId, draft: payload.draft || null }, ...(next.reviewQueue || [])];
      break;
    case 'review.status.updated': {
      const review = (next.reviewQueue || []).find(item => item.id === payload.id);
      next.reviewQueue = (next.reviewQueue || []).map(item => item.id === payload.id ? { ...item, status: payload.status } : item);
      if (review && ['approved', 'published'].includes(payload.status) && review.draft && !review.publishedQuestionId) {
        const question = { id: `q-${Date.now()}`, code: `GEN-${Date.now().toString().slice(-6)}`, title: review.draft.title || review.title, skill: review.draft.skill || 'General', difficulty: review.draft.difficulty || 'Medium', status: 'published', variants: 1, prompt: review.draft.prompt || '', answer: review.draft.answer || '', hint: review.draft.hint || '', solution: review.draft.solution || '', sourceReviewId: review.id };
        next.questionBank = [question, ...(next.questionBank || [])];
        next.reviewQueue = next.reviewQueue.map(item => item.id === payload.id ? { ...item, publishedQuestionId: question.id } : item);
      }
      break;
    }
    case 'assignment.created':
      next.tutorAssignments = [{ id: `assignment-${Date.now()}`, title: payload.title || 'New learning assignment', group: payload.group || 'Methods Tuesday', due: payload.due || '27 Jul', recipients: payload.recipients || 5, recipientIds: payload.recipientIds || [], contentId: payload.contentId || null, completion: 0 }, ...(next.tutorAssignments || [])];
      break;
    case 'attempt.recorded': {
      if (payload.attemptKey && (next.practiceAttempts || []).some(item => item.attemptKey === payload.attemptKey)) return next;
      const attempt = { id: `attempt-${Date.now()}`, attemptKey: payload.attemptKey, questionId: payload.questionId, skill: payload.skill || 'Derivative at a point', correct: Boolean(payload.correct), hinted: Boolean(payload.hinted), answer: payload.answer || '', createdAt: new Date().toISOString() };
      next.practiceAttempts = [ ...(next.practiceAttempts || []), attempt ];
      next.masterySkills = (next.masterySkills || []).map(item => item.name === attempt.skill ? { ...item, independent: Math.max(0, Math.min(100, item.independent + (attempt.correct && !attempt.hinted ? 4 : attempt.correct ? 1 : 0))), trend: attempt.correct ? 'improving' : item.trend } : item);
      next.assignments = (next.assignments || []).map(item => {
        if (item.status !== 'active') return item;
        const progress = Math.min(100, item.progress + (attempt.correct ? 5 : 1));
        return { ...item, progress, status: progress >= 100 ? 'complete' : item.status };
      });
      break;
    }
    default:
      throw new Error(`Unsupported event: ${event?.type || 'unknown'}`);
  }
  return next;
}

const roleEventPermissions = {
  student: new Set(['preferences.updated', 'profile.updated', 'lesson.progressed', 'onboarding.completed', 'question.draft.saved', 'attempt.recorded', 'group.joined', 'group.consent.accepted', 'note.saved', 'note.deleted']),
  tutor: new Set(['preferences.updated', 'profile.updated', 'onboarding.completed', 'assignment.created']),
  admin: new Set(['preferences.updated', 'profile.updated', 'onboarding.completed', 'lesson.block.saved', 'lesson.review.submitted', 'question.draft.saved', 'question.review.submitted', 'review.status.updated']),
};

function send(res, status, body) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'access-control-allow-origin': allowedOrigin,
    'access-control-allow-methods': 'GET, PUT, POST, OPTIONS',
    'access-control-allow-headers': 'content-type, authorization, x-aurelia-user, x-aurelia-role',
  });
  res.end(JSON.stringify(body));
}

async function body(req) {
  let value = '';
  for await (const chunk of req) value += chunk;
  return value ? JSON.parse(value) : {};
}

const server = createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {});
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  try {
    if (url.pathname === '/api/health' && req.method === 'GET') return send(res, 200, { ok: true, service: 'aurelia-api', version: 1 });
    if (url.pathname === '/api/auth/sign-in' && req.method === 'POST') {
      const input = await body(req);
      if (input.email) {
        const email = String(input.email).trim().toLowerCase();
        const users = await readAuthUsers();
        const record = users[email];
        if (!record || !passwordMatches(String(input.password || ''), record)) return send(res, 401, { error: 'Email or password is incorrect' });
        return send(res, 200, { data: { userId: record.userId, role: record.role, profile: record.profile, signedIn: true, token: issueToken(record.userId, record.role) } });
      }
      const userId = input.userId || 'student-amelia';
      const role = input.role || demoUsers[userId];
      if (demoUsers[userId] !== role) return send(res, 401, { error: 'Invalid demo credentials' });
      return send(res, 200, { data: { userId, role, profile: demoProfiles[userId], signedIn: true, token: issueToken(userId, role) } });
    }
    if (url.pathname === '/api/auth/sign-out' && req.method === 'POST') {
      const value = String(req.headers.authorization || '');
      if (!value.startsWith('Bearer ')) return send(res, 401, { error: 'A signed-in session is required' });
      revokedTokens.add(value.slice(7));
      return send(res, 200, { data: { signedIn: false } });
    }
    if (url.pathname === '/api/auth/register' && req.method === 'POST') {
      const input = await body(req);
      const email = String(input.email || '').trim().toLowerCase();
      const password = String(input.password || '');
      const role = ['student', 'tutor'].includes(input.role) ? input.role : 'student';
      if (!email.includes('@') || password.length < 8) return send(res, 400, { error: 'A valid email and an eight-character password are required' });
      const users = await readAuthUsers();
      if (users[email]) return send(res, 409, { error: 'An account already exists for this email' });
      const userId = `${role}-${randomBytes(4).toString('hex')}`;
      const digest = passwordDigest(password);
      const profile = { name: email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase()), initials: email.slice(0, 2).toUpperCase() };
      users[email] = { userId, role, profile, ...digest, createdAt: new Date().toISOString() };
      await writeAuthUsers(users);
      return send(res, 201, { data: { userId, role, profile, signedIn: true, token: issueToken(userId, role) } });
    }
    if (url.pathname === '/api/state' && req.method === 'GET') {
      const user = authorize(req);
      if (!user) return send(res, 401, { error: 'A signed-in session is required' });
      return send(res, 200, { data: await readUserState(user.userId, user.role) });
    }
    if (url.pathname === '/api/admin/users' && req.method === 'GET') {
      const user = authorize(req);
      if (!user) return send(res, 401, { error: 'A signed-in session is required' });
      if (user.role !== 'admin') return send(res, 403, { error: 'Admin access is required' });
      const users = await readAuthUsers();
      const registered = Object.entries(users).map(([email, record]) => ({ email, userId: record.userId, role: record.role, profile: record.profile, createdAt: record.createdAt, status: 'active' }));
      const seeded = Object.entries(demoUsers).map(([userId, role]) => ({ userId, role, profile: demoProfiles[userId], status: 'demo' }));
      return send(res, 200, { data: [...seeded, ...registered.filter(item => !seeded.some(seedUser => seedUser.userId === item.userId))] });
    }
    if (url.pathname === '/api/tutor/students' && req.method === 'GET') {
      const user = authorize(req);
      if (!user) return send(res, 401, { error: 'A signed-in session is required' });
      if (user.role !== 'tutor') return send(res, 403, { error: 'Tutor access is required' });
      return send(res, 200, { data: await readTutorStudents(user.userId) });
    }
    if (url.pathname === '/api/state' && req.method === 'PUT') {
      return send(res, 405, { error: 'Whole-state writes are disabled; use an authorized domain event' });
    }
    if (url.pathname === '/api/events' && req.method === 'POST') {
      const user = authorize(req);
      if (!user) return send(res, 401, { error: 'A signed-in session is required' });
      const event = await body(req);
      if (!event?.type) return send(res, 400, { error: 'Event type is required' });
      if (!roleEventPermissions[user.role]?.has(event.type)) return send(res, 403, { error: 'This role is not allowed to perform that action' });
      if (event.type === 'group.joined') {
        const shared = await readSharedLearning();
        const group = (shared.groups || []).find(item => item.code.toUpperCase() === String(event.payload?.code || '').trim().toUpperCase());
        if (!group) return send(res, 404, { error: 'That invite code is not active' });
        event.payload = { ...event.payload, group };
        await writeSharedLearning({ ...shared, groups: (shared.groups || []).map(item => item.id === group.id ? { ...item, members: [...(item.members || []).filter(member => (typeof member === 'string' ? member : member.userId) !== user.userId), { userId: user.userId, status: 'pending-consent', consentVersion: null }] } : item) });
      }
      if (event.type === 'group.consent.accepted') {
        const shared = await readSharedLearning();
        const group = (shared.groups || []).find(item => item.id === event.payload?.groupId);
        const member = group?.members?.find(item => (typeof item === 'string' ? item : item.userId) === user.userId);
        if (!group || !member) return send(res, 404, { error: 'You do not have a pending membership for that group' });
        await writeSharedLearning({ ...shared, groups: (shared.groups || []).map(item => item.id === group.id ? { ...item, members: (item.members || []).map(entry => (typeof entry === 'string' ? entry : entry.userId) === user.userId ? { userId: user.userId, status: 'active', consentVersion: event.payload?.consentVersion || 'v1' } : entry) } : item) });
      }
      const current = await readUserState(user.userId, user.role);
      const next = applyEvent(current, event);
      if (event.type === 'assignment.created') {
        const created = next.tutorAssignments?.[0];
        if (created) {
          const shared = await readSharedLearning();
          const exists = (shared.assignments || []).some(item => item.id === created.id || (event.payload?.eventId && item.eventId === event.payload.eventId));
          if (!exists) await writeSharedLearning({ ...shared, assignments: [{ ...created, eventId: event.payload?.eventId, tutor: user.userId, status: 'upcoming', progress: 0, progressByUser: {}, statusByUser: {} }, ...(shared.assignments || [])] });
        }
      }
      if (event.type === 'attempt.recorded' && user.role === 'student') {
        const shared = await readSharedLearning();
        const assignments = (shared.assignments || []).map(item => {
          const recipients = Array.isArray(item.recipientIds) && item.recipientIds.length ? item.recipientIds : (shared.groups || []).some(group => (group.members || []).some(member => (typeof member === 'string' ? member : member.userId) === user.userId)) ? [user.userId] : [];
          if (!recipients.includes(user.userId)) return item;
          const currentProgress = Number(item.progressByUser?.[user.userId] ?? item.progress ?? 0);
          const progress = Math.min(100, currentProgress + (event.payload?.correct ? 5 : 1));
          return { ...item, progressByUser: { ...(item.progressByUser || {}), [user.userId]: progress }, statusByUser: { ...(item.statusByUser || {}), [user.userId]: progress >= 100 ? 'complete' : 'active' } };
        });
        await writeSharedLearning({ ...shared, assignments });
      }
      return send(res, 200, { data: await writeUserState(user, next) });
    }
    return send(res, 404, { error: 'Not found' });
  } catch (error) {
    console.error(error);
    return send(res, 500, { error: 'Internal server error' });
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Aurelia API listening on http://127.0.0.1:${port}`);
});
