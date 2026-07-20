import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Check, Clock3, Compass, RotateCcw, Target } from 'lucide-react';
import { InlineMath } from 'react-katex';
import { assignments, curriculum, differentiationLessons, masterySkills, studentProfile as seedStudentProfile } from '../product-model';
import { BuildBrief, PageHeading, PrimaryButton, ProgressBar, SectionHeading, Status } from '../components/ProductShell';
import { FormulaText } from '../components/FormulaText';
import { useProductStore } from '../product-store';

export function StudentRouter({ route, navigate }) {
  if (route === 'student/home') return <StudentHome navigate={navigate} />;
  if (route === 'student/curriculum' || route === 'student/course/methods-34') return <CurriculumGallery navigate={navigate} />;
  if (route.startsWith('student/chapter/')) return <ChapterPage navigate={navigate} chapterId={route.replace('student/chapter/', '')} />;
  if (route === 'student/practice') return <PracticeHub navigate={navigate} />;
  if (route === 'student/practice/session') return <PracticeSessionFunctional navigate={navigate} />;
  if (route === 'student/review') return <ReviewPage navigate={navigate} />;
  if (route === 'student/progress') return <ProgressPageFunctional navigate={navigate} />;
  if (route === 'student/assignments') return <AssignmentsPage navigate={navigate} />;
  if (route.startsWith('student/assignments/')) return <StudentAssignmentDetail navigate={navigate} assignmentId={route.slice('student/assignments/'.length)} />;
  if (route === 'student/settings') return <StudentSettings />;
  if (route === 'student/notes') return <StudentNotes />;
  return <StudentHome navigate={navigate} />;
}

function StudentHome({ navigate }) {
  const { snapshot } = useProductStore();
  const mastery = Math.round(snapshot.masterySkills.reduce((sum, item) => sum + item.independent, 0) / snapshot.masterySkills.length);
  const studentProfile = snapshot.session?.profile || seedStudentProfile;
  return <div className="product-page student-home">
    <PageHeading eyebrow="VCE MATHEMATICAL METHODS · UNITS 3 & 4" title={`Good afternoon, ${studentProfile.name.split(' ')[0]}.`} description="You are one independent check away from consolidating tangent lines." action={<div className="mastery-orbit"><span>INDEPENDENT MASTERY</span><strong>{mastery}<small>%</small></strong><p>{studentProfile.weeklyLessons} lessons this week</p></div>} />
    <section className="resume-feature"><div><p className="product-eyebrow">RETURN TO YOUR LESSON</p><h2>Tangent lines</h2><p>Lesson 17 · Guided question complete · Practice remains</p><PrimaryButton onClick={() => navigate('lesson')}>Resume lesson <ArrowRight /></PrimaryButton></div><div className="curve-motif" aria-hidden="true"><i /><b /><span /></div></section>
    <SectionHeading eyebrow="YOUR NEXT IDEAS" title="Continue along the thread." aside="Move freely. Completed lessons stay marked." />
    <div className="learning-thread">
      <button className="thread-primary" onClick={() => navigate('student/chapter/differentiation')}><span>NOW</span><div><small>CHAPTER 03</small><h3>Differentiation & change</h3><p>Return to tangent lines, then continue into stationary points.</p></div><ProgressBar value={45} label="45% independent mastery" /><ArrowRight /></button>
      <button onClick={() => navigate('student/course/methods-34')}><span>UP NEXT</span><div><small>UNIT 4</small><h3>Integration</h3><p>See accumulation as the reverse story of change.</p></div><ArrowRight /></button>
    </div>
  </div>;
}

function CurriculumGallery({ navigate }) {
  return <div className="product-page">
    <PageHeading eyebrow="YOUR CURRICULUM" title="Methods 3 & 4" description="One connected course of ideas, mapped to the VCE study design." action={<PrimaryButton quiet onClick={() => navigate('student/practice')}>Start mixed practice</PrimaryButton>} />
    <div className="course-intro"><span>2026</span><p>Five chapters. Thirty-nine lessons. Every lesson connects visual intuition to VCE-level reasoning.</p></div>
    {curriculum.units.map(unit => <section className="curriculum-unit" key={unit.id}><SectionHeading eyebrow={unit.label.toUpperCase()} title={unit.title} /><div className="chapter-list">{unit.chapters.map(chapter => <button key={chapter.id} onClick={() => navigate(`student/chapter/${chapter.id}`)}><span>{chapter.number}</span><div><h3>{chapter.title}</h3><p>{chapter.lessons} lessons</p></div><ProgressBar value={chapter.progress} label={`${chapter.progress}%`} /><ArrowRight /></button>)}</div></section>)}
  </div>;
}

function ChapterPage({ navigate, chapterId = 'differentiation' }) {
  const chapter = curriculum.units.flatMap(unit => unit.chapters).find(item => item.id === chapterId) || curriculum.units[0].chapters[2];
  const isDifferentiation = chapter.id === 'differentiation';
  const lessonItems = isDifferentiation ? differentiationLessons : Array.from({ length: Math.min(chapter.lessons, 6) }, (_, index) => ({ id: `${chapter.id}-${index + 1}`, number: String(index + 1).padStart(2, '0'), title: `${chapter.title.split(' & ')[0]} · Lesson ${index + 1}`, duration: 14 + index * 3, mastery: index === 0 ? chapter.progress : 0, state: index === 0 ? 'current' : 'available' }));
  return <div className="product-page chapter-page">
    <PageHeading eyebrow={`${chapter.number || '03'} · ${chapter.title.toUpperCase()}`} title={chapter.title} description={isDifferentiation ? 'Learn to see a changing quantity through its local rate.' : 'Build the ideas in sequence, then test them independently.'} action={<PrimaryButton onClick={() => isDifferentiation ? navigate('lesson') : navigate('student/practice/session')}>{isDifferentiation ? 'Continue lesson' : 'Start practice'} <ArrowRight /></PrimaryButton>} />
    <div className="chapter-concept"><div className="chapter-number">{chapter.number}</div><div><p className="product-eyebrow">THE CENTRAL IDEA</p><blockquote>{isDifferentiation ? 'A derivative is not merely a rule. It is a way of seeing what a system is doing now.' : `Understand ${chapter.title.toLowerCase()} by moving from a visual idea to a VCE-level method.`}</blockquote></div><div className="mini-slope" aria-hidden="true"><i /><b /></div></div>
    <SectionHeading eyebrow="LESSON PATH" title="Build the idea carefully." aside={`${chapter.lessons} lessons · approximately ${Math.round(chapter.lessons * 18)} minutes`} />
    <div className="lesson-list">{lessonItems.map(lesson => <button key={lesson.id} className={lesson.state === 'current' ? 'current' : ''} onClick={() => lesson.id === 'tangents' ? navigate('lesson') : navigate('student/practice/session')}><span>{lesson.number}</span><div><h3>{lesson.title}</h3><p><Clock3 /> {lesson.duration} min</p></div><Status tone={lesson.state === 'mastered' ? 'success' : lesson.state === 'current' ? 'gold' : 'neutral'}>{lesson.state.replace('-', ' ')}</Status>{lesson.mastery > 0 && <ProgressBar value={lesson.mastery} />}<ArrowRight /></button>)}</div>
  </div>;
}

function PracticeHub({ navigate }) {
  const modes = [
    ['Quick practice', 'A focused set of five questions from your current chapter.', '5 questions', Compass],
    ['Target weaknesses', 'Prioritise skills where independent evidence is still thin.', 'Adaptive', Target],
    ['Chapter review', 'Choose a chapter and move from recall to application.', '10–15 min', BookOpen],
    ['Exam-style set', 'Longer questions with VCAA-style communication and working.', 'Untimed', Clock3],
  ];
  return <div className="product-page"><PageHeading eyebrow="PRACTICE" title="Choose the kind of thinking you need." description="Practice should answer a purpose, not simply fill time." /><div className="practice-modes">{modes.map(([title, description, meta, Icon]) => <button key={title} onClick={() => navigate('student/practice/session')}><Icon /><span>{String(modes.findIndex(item => item[0] === title) + 1).padStart(2, '0')}</span><h2>{title}</h2><p>{description}</p><small>{meta}</small><ArrowRight /></button>)}</div><BuildBrief title="Practice generation" outcome="Generate a session from approved question variants using skill targets, difficulty and recent evidence. Never generate unreviewed content directly for students." data="question versions, variant groups, skill evidence, exclusions, session seed" states="loading, no eligible questions, resumed session, submitted, network retry" /></div>;
}

function PracticeSessionFunctional({ navigate }) {
  const { snapshot, actions } = useProductStore();
  const questions = (snapshot.questionBank || []).filter(question => question.status === 'published' && question.prompt && question.answer).slice(0, 3).map((question, index) => ({ ...question, n: String(index + 1).padStart(2, '0'), expected: question.answer, prompt: <FormulaText>{question.prompt}</FormulaText> }));
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const normalise = value => (value || '').replaceAll(' ', '').toLowerCase();
  const score = questions.filter(question => normalise(answers[question.id]) === normalise(question.expected)).length;
  const checkAnswers = () => { questions.forEach(question => { const answer = answers[question.id] || ''; actions.recordAttempt({ questionId: question.id, attemptKey: `published:${question.id}:${normalise(answer)}`, skill: question.skill, correct: normalise(answer) === normalise(question.expected), answer }); }); setSubmitted(true); };
  return <div className="product-page compact-practice-page"><PageHeading eyebrow="QUICK PRACTICE · PUBLISHED QUESTIONS" title="Three short checks." description="Answer everything on this page. Your independent evidence is saved as you check." action={<span className="question-count">{Object.keys(answers).filter(key => answers[key]).length} / {questions.length} answered</span>} /><div className="compact-question-list">{questions.map(question => { const correct = normalise(answers[question.id]) === normalise(question.expected); return <article key={question.id}><span>{question.n}</span><div><h2>{question.prompt}</h2><input value={answers[question.id] || ''} onChange={event => { setSubmitted(false); setAnswers({ ...answers, [question.id]: event.target.value }); }} placeholder="Your answer" aria-label={`Answer question ${question.n}`} />{submitted && <p className={correct ? 'answer-correct' : 'answer-incorrect'}>{correct ? <><Check /> Correct</> : 'Try this one again before continuing.'}</p>}</div></article>; })}</div>{questions.length ? <footer className="practice-submit"><p>{submitted ? `${score} of ${questions.length} independent answers correct.` : 'Checking does not reveal the worked solution.'}</p><PrimaryButton onClick={checkAnswers}>Check answers <ArrowRight /></PrimaryButton></footer> : <div className="empty-state"><strong>No published questions are available yet.</strong><p>Return to the curriculum while the next practice set is prepared.</p><PrimaryButton quiet onClick={() => navigate('student/curriculum')}>Back to curriculum <ArrowRight /></PrimaryButton></div>}</div>;
}

function PracticeSession({ navigate }) {
  const { actions } = useProductStore();
  const questions = [
    { id: 'q1', n: '01', prompt: <>Find <InlineMath math="f'(2)" /> for <InlineMath math="f(x)=x^2+3x" />.</>, expected: '7' },
    { id: 'q2', n: '02', prompt: <>Find the gradient of <InlineMath math="y=4x^2-x" /> at <InlineMath math="x=1" />.</>, expected: '7' },
    { id: 'q3', n: '03', prompt: <>Write the tangent to <InlineMath math="y=x^2" /> at <InlineMath math="(2,4)" />.</>, expected: 'y=4x-4' },
  ];
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const normalise = value => (value || '').replaceAll(' ', '').toLowerCase();
  const score = questions.filter(question => normalise(answers[question.id]) === question.expected).length;
  const checkAnswers = () => { questions.forEach(question => { const answer = answers[question.id] || ''; actions.recordAttempt({ questionId: question.id, attemptKey: `quick-differentiation:${question.id}:${normalise(answer)}`, skill: 'Differentiation', correct: normalise(answer) === question.expected, answer }); }); setSubmitted(true); };
  return <div className="product-page compact-practice-page"><PageHeading eyebrow="QUICK PRACTICE · DIFFERENTIATION" title="Three short checks." description="Answer everything on this page. Your independent evidence is saved as you check." action={<span className="question-count">{Object.keys(answers).filter(key => answers[key]).length} / 3 answered</span>} /><div className="compact-question-list">{questions.map(question => { const correct = normalise(answers[question.id]) === question.expected; return <article key={question.id}><span>{question.n}</span><div><h2>{question.prompt}</h2><input value={answers[question.id] || ''} onChange={event => { setSubmitted(false); setAnswers({ ...answers, [question.id]: event.target.value }); }} placeholder="Your answer" aria-label={`Answer question ${question.n}`} />{submitted && <p className={correct ? 'answer-correct' : 'answer-incorrect'}>{correct ? <><Check /> Correct</> : 'Try this one again before continuing.'}</p>}</div></article>; })}</div><footer className="practice-submit"><p>{submitted ? `${score} of 3 independent answers correct.` : 'Checking does not reveal the worked solution.'}</p><PrimaryButton onClick={checkAnswers}>Check answers <ArrowRight /></PrimaryButton></footer></div>;
}

function ReviewPage({ navigate }) {
  const { snapshot } = useProductStore();
  const mistakes = snapshot.practiceAttempts.filter(item => !item.correct);
  return <div className="product-page"><PageHeading eyebrow="REVIEW" title="Return to the idea, not just the answer." description="Mistakes are grouped by the misconception they reveal." />{mistakes.length ? <section className="review-focus"><p className="product-eyebrow">MOST USEFUL NEXT REVIEW</p><h2>{mistakes[0].skill}</h2><p>{mistakes.length} recent attempt{mistakes.length === 1 ? '' : 's'} suggest this idea is worth revisiting before a fresh independent check.</p><div><PrimaryButton onClick={() => navigate('student/practice/session')}>Retry an equivalent question <RotateCcw /></PrimaryButton><PrimaryButton quiet onClick={() => navigate('lesson')}>Revisit the lesson</PrimaryButton></div></section> : <section className="review-focus review-empty"><p className="product-eyebrow">NOTHING TO REVIEW</p><h2>Your recent work is holding.</h2><p>Complete a practice set and this space will surface the most useful next idea.</p><PrimaryButton onClick={() => navigate('student/practice/session')}>Start practice <ArrowRight /></PrimaryButton></section>}<BuildBrief title="Misconception groups" outcome="Show evidence-backed patterns with links to the exact attempt, relevant lesson moment and an equivalent retry." data="attempts, answer-rule diagnostics, skill tags, hint events, variant groups" states="no mistakes yet, unresolved, improving, independently resolved" /></div>;
}

function ProgressPageFunctional({ navigate }) {
  const { snapshot } = useProductStore();
  const skills = snapshot.masterySkills || [];
  const mastery = skills.length ? Math.round(skills.reduce((sum, item) => sum + item.independent, 0) / skills.length) : 0;
  return <div className="product-page"><PageHeading eyebrow="YOUR PROGRESS" title="Understanding, made visible." description="Independent mastery is kept separate from guided practice." action={<div className="mastery-orbit small"><span>OVERALL</span><strong>{mastery}<small>%</small></strong></div>} /><section className="progress-overview"><div><p className="product-eyebrow">YOUR SKILLS</p><h2>Strength grows where you practise independently.</h2><p>Use the map to choose your next idea. Every thread remains accessible as a simple list.</p></div><div className="skill-map" aria-label="Skill mastery map">{skills.map((skill, index) => <button className="skill-node" key={skill.name} style={{ '--node-index': index }} onClick={() => navigate('student/practice/session')}><span>{String(index + 1).padStart(2, '0')}</span><strong>{skill.name}</strong><small>{skill.independent}% independent</small></button>)}</div></section><div className="mastery-table"><header><span>Skill family</span><span>Independent</span><span>Guided</span><span>Trend</span></header>{skills.map(skill => <div key={skill.name}><strong>{skill.name}</strong><ProgressBar value={skill.independent} label={`${skill.independent}%`} /><ProgressBar value={skill.guided} label={`${skill.guided}%`} /><span>{skill.trend}</span></div>)}</div></div>;
}

function ProgressPage() {
  const { snapshot } = useProductStore();
  const mastery = Math.round(snapshot.masterySkills.reduce((sum, item) => sum + item.independent, 0) / snapshot.masterySkills.length);
  return <div className="product-page"><PageHeading eyebrow="YOUR PROGRESS" title="Understanding, made visible." description="Independent mastery is kept separate from guided practice." action={<div className="mastery-orbit small"><span>OVERALL</span><strong>{mastery}<small>%</small></strong></div>} /><div className="mastery-table"><header><span>Skill family</span><span>Independent</span><span>Guided</span><span>Trend</span></header>{snapshot.masterySkills.map(skill => <div key={skill.name}><strong>{skill.name}</strong><ProgressBar value={skill.independent} label={`${skill.independent}%`} /><ProgressBar value={skill.guided} label={`${skill.guided}%`} /><span>{skill.trend}</span></div>)}</div><section className="knowledge-map-placeholder"><div><p className="product-eyebrow">KNOWLEDGE MAP</p><h2>See how every idea connects.</h2><p>The production view should use an accessible semantic graph with a list alternative—not a decorative constellation.</p></div><div className="map-nodes" aria-hidden="true"><i /><i /><i /><i /><b /><span /></div></section></div>;
}

function AssignmentsPage({ navigate }) {
  const { snapshot } = useProductStore();
  return <div className="product-page"><PageHeading eyebrow="ASSIGNMENTS" title="Work chosen with purpose." description="Assignments from your connected tutor appear alongside—never above—your own learning path." /><div className="assignment-list">{snapshot.assignments.length ? snapshot.assignments.map(item => <article key={item.id} onClick={() => navigate(`student/assignments/${item.id}`)}><Status tone={item.status === 'complete' ? 'success' : item.status === 'active' ? 'gold' : 'neutral'}>{item.status}</Status><div><h2>{item.title}</h2><p>{item.tutor} · {item.items} questions · due {item.due}</p></div><ProgressBar value={item.progress} label={`${item.progress}% complete`} />{item.status !== 'complete' && <PrimaryButton quiet onClick={event => { event.stopPropagation(); navigate(`student/assignments/${item.id}`); }}>{item.progress ? 'Continue' : 'Begin'} <ArrowRight /></PrimaryButton>}</article>) : <div className="empty-state assignment-empty"><strong>No assignments yet.</strong><p>Your tutor can send a focused practice set here. In the meantime, continue from your learning path.</p><PrimaryButton quiet onClick={() => navigate('student/curriculum')}>Open curriculum <ArrowRight /></PrimaryButton></div>}</div></div>;
}

function StudentAssignmentDetail({ navigate, assignmentId }) {
  const { snapshot } = useProductStore();
  const assignment = snapshot.assignments.find(item => item.id === assignmentId);
  if (!assignment) return <div className="product-page"><PageHeading eyebrow="ASSIGNMENT" title="This assignment is no longer available." description="It may have been archived or removed from your tutor’s workspace." action={<PrimaryButton onClick={() => navigate('student/assignments')}>Back to assignments <ArrowRight /></PrimaryButton>} /></div>;
  const complete = assignment.status === 'complete';
  return <div className="product-page narrow-page"><PageHeading eyebrow="ASSIGNMENT · VCE MATHEMATICAL METHODS" title={assignment.title} description={`${assignment.tutor} · due ${assignment.due}`} action={<Status tone={complete ? 'success' : 'gold'}>{complete ? 'Complete' : 'In progress'}</Status>} /><section className="assignment-detail-hero"><div><p className="product-eyebrow">YOUR PROGRESS</p><strong>{assignment.progress}%</strong><p>{assignment.items} questions selected to reinforce the current thread.</p></div><ProgressBar value={assignment.progress} label={`${assignment.progress}% complete`} /></section><section className="assignment-detail-content"><p className="product-eyebrow">WHAT TO EXPECT</p><h2>{assignment.contentId === 'practice-tangents' ? 'A compact practice set.' : 'A guided lesson followed by a check.'}</h2><p>{complete ? 'You completed this assignment. Revisit it whenever you want to strengthen the idea.' : 'Work at your own pace. Hints preserve understanding, but hinted attempts do not count as independent mastery.'}</p><PrimaryButton onClick={() => navigate('student/practice/session')}>{complete ? 'Review the practice' : assignment.progress ? 'Continue assignment' : 'Begin assignment'} <ArrowRight /></PrimaryButton></section><button className="quiet-link" onClick={() => navigate('student/assignments')}>Back to all assignments</button></div>;
}

function StudentSettings() {
  const { snapshot, actions } = useProductStore();
  const profile = snapshot.session?.profile || {};
  const [name, setName] = useState(profile.name || 'Amelia Chen');
  useEffect(() => {
    if (profile.name && profile.name !== name) setName(profile.name);
  }, [profile.name]);
  const saveName = () => {
    const nextName = name.trim();
    if (!nextName || nextName === profile.name) return;
    actions.updateProfile({ name: nextName, initials: nextName.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase() });
  };
  const preferences = snapshot.preferences || {};
  const group = snapshot.groups?.[0];
  const [code, setCode] = useState('');
  const [joinMessage, setJoinMessage] = useState('');
  const join = () => { const invite = code.trim().toUpperCase(); if (!invite) return; if (invite !== 'AU-4827') { setJoinMessage('That invite code is not active.'); return; } actions.joinGroup(invite); setJoinMessage('Invite accepted. Review the sharing statement to connect.'); setCode(''); };
  return <div className="product-page narrow-page"><PageHeading eyebrow="SETTINGS" title="Your learning space." description="Manage only the preferences that materially affect your experience." /><div className="settings-sections"><section><h2>Profile</h2><label>Display name<input value={name} onChange={event => setName(event.target.value)} onBlur={saveName} onKeyDown={event => event.key === 'Enter' && saveName()} /></label><label>Course<input value="VCE Mathematical Methods 3 & 4" disabled readOnly /></label></section><section><h2>Tutor connection</h2><p>Ms Patel can see lesson progress, question attempts, hint use and assignments. Private notes and future AI conversations are not shared.</p>{group ? group.membershipStatus === 'pending-consent' ? <><p className="settings-note">You have joined {group.name}. Review the sharing statement before your tutor can see learning evidence.</p><PrimaryButton quiet onClick={() => actions.acceptGroupConsent(group.id)}>Accept sharing and connect</PrimaryButton></> : <p className="settings-note">Connected to {group.name}. Sharing is active for this tutor group.</p> : <div className="inline-form"><label>Invite code<input value={code} onChange={event => setCode(event.target.value)} placeholder="AU-4827" /></label><PrimaryButton quiet onClick={join}>Join group</PrimaryButton></div>}{joinMessage && <small className="settings-note">{joinMessage}</small>}{group?.membershipStatus === 'active' && <PrimaryButton quiet onClick={() => actions.updatePreferences({ tutorSharing: !preferences.tutorSharing })}>{preferences.tutorSharing ? 'Pause tutor sharing' : 'Resume tutor sharing'}</PrimaryButton>}{group?.membershipStatus === 'active' && <small className="settings-note">{preferences.tutorSharing ? 'Sharing is active for your connected tutor.' : 'Sharing is paused. Your tutor will not receive new learning evidence.'}</small>}</section><section><h2>Preferences</h2><label><input type="checkbox" checked={preferences.digest !== false} onChange={event => actions.updatePreferences({ digest: event.target.checked })} /> Reduced notification digest</label><label><input type="checkbox" checked={preferences.reducedMotion === true} onChange={event => actions.updatePreferences({ reducedMotion: event.target.checked })} /> Prefer reduced motion</label></section></div></div>;
}

function StudentNotes() {
  const { snapshot, actions } = useProductStore();
  const [activeId, setActiveId] = useState(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const notes = snapshot.notes || [];
  const open = note => { setActiveId(note.id); setTitle(note.title); setBody(note.body); };
  const newNote = () => { setActiveId(null); setTitle(''); setBody(''); };
  const save = () => { if (!title.trim() && !body.trim()) return; actions.saveNote({ id: activeId, title: title.trim() || 'Untitled note', body: body.trim() }); setActiveId(null); setTitle(''); setBody(''); };
  return <div className="product-page notes-page"><PageHeading eyebrow="PRIVATE NOTES" title="Keep the ideas that are yours." description="These notes belong only to you. They are never included in tutor evidence or shared learning data." action={<PrimaryButton onClick={newNote}>New note <ArrowRight /></PrimaryButton>} /><div className="notes-layout"><aside className="notes-list">{notes.length ? notes.map(note => <button className={activeId === note.id ? 'active' : ''} key={note.id} onClick={() => open(note)}><strong>{note.title}</strong><span>{note.body.slice(0, 70) || 'Empty note'}</span></button>) : <div className="empty-state"><strong>Your notebook is empty.</strong><p>Capture a connection, a question or a method to revisit later.</p></div>}</aside><section className="note-editor"><label>Title<input value={title} onChange={event => setTitle(event.target.value)} placeholder="A useful idea" /></label><label>Note<textarea value={body} onChange={event => setBody(event.target.value)} placeholder="Write in your own words…" /></label><div><PrimaryButton onClick={save}>Save note</PrimaryButton>{activeId && <PrimaryButton quiet onClick={() => { actions.deleteNote(activeId); newNote(); }}>Delete</PrimaryButton>}</div></section></div></div>;
}
