const $ = id => document.getElementById(id);
const view = $('content');
const modal = $('modal');
let catalog, state, runningSet, route, lessonMode = 'concept', localToast, focusUntil = 0, focusDuration = 25, speech;
let recalled = new Set();

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const svg = {
  orbit:'<circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="4" ry="10" transform="rotate(45 12 12)"/><path d="M12 10v4m-2-2h4"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/>',
  book:'<path d="M4 5h4a4 4 0 0 1 4 4v11a4 4 0 0 0-4-4H4zm16 0h-4a4 4 0 0 0-4 4v11a4 4 0 0 1 4-4h4z"/>',
  list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  sparkle:'<path d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z"/>',
  chat:'<path d="M20 12a8 8 0 0 1-8 8H4l1.6-4A8 8 0 1 1 20 12Z"/><path d="M8 12h8"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  file:'<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
  timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v5l3 2M9 2h6"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4m-7 7h2m3 0h2m-7 3h2"/>',
  flash:'<path d="m13 2-8 12h6l-1 8 9-12h-6z"/>',
  repeat:'<path d="M20 10a8 8 0 1 0 0 5m0-11v6h-6"/>',
  chart:'<path d="M4 4v16h16M8 16v-4m4 4V8m4 8V5"/>',
  lab:'<path d="M9 3h6m-5 0v7l-6 9a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-9V3M7 15h10"/>',
  building:'<path d="M3 9h18L12 3zM5 21h14M7 11v7m5-7v7m5-7v7"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  person:'<circle cx="12" cy="8" r="3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
  search:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
  moon:'<path d="M20 15a8 8 0 0 1-11-11A8 8 0 1 0 20 15Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  close:'<path d="m5 5 14 14m0-14L5 19"/>',
  check:'<path d="m5 12 5 5L20 7"/>',
};
const icon = key => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svg[key] ?? svg.info}</svg>`;
const groups = [
  ['Workspace', [['dashboard','Overview','grid'],['learning','My Learning','book'],['syllabus','Official Syllabus','list'],['classroom','AI Classroom','sparkle'],['tutor','Personal Tutor','chat']]],
  ['Practice', [['practice','Practice Arena','target'],['pyq','Past Papers','file'],['mock','Mock Tests','timer'],['planner','Study Planner','calendar']]],
  ['Review', [['notes','Notes & Formulas','book'],['flashcards','Flashcards','flash'],['revision','Revision Center','repeat'],['mistakes','Mistake Notebook','file']]],
  ['Resources', [['labs','Interactive Lab','lab'],['analytics','Performance','chart'],['mentor','Study Mentor','sparkle'],['college','Admissions','building'],['info','GATE 2027 Info','info'],['settings','Profile & Settings','person']]],
];
const allRoutes = Object.fromEntries(groups.flatMap(group => group[1]).map(([id,title,glyph]) => [id,{title,glyph}]));
const ru = (to,label,cls='') => `<a class="${cls}" href="#${escape(to)}">${escape(label)}</a>`;
const link = (url,label,cls='') => `<a class="${cls}" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)} ↗</a>`;
const button = (label,action,cls='secondary',data='') => `<button class="button ${cls}" type="button" data-action="${action}" ${data}>${label}</button>`;
const topicAttr = topic => `data-topic="${escape(topic)}"`;
const list = rows => `<div class="list">${rows.join('')}</div>`;
const badge = (title,tone='') => `<span class="badge ${tone}">${escape(title)}</span>`;
const symbol = (glyph,tone='') => `<span class="symbol ${tone}">${icon(glyph)}</span>`;
const empty = (title,action='') => `<div class="blank"><p>${title}</p>${action}</div>`;
const head = (title, subtitle, action='', eyebrow='') => `<div class="page-intro"><div>${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<h1>${title}</h1><p class="sub">${subtitle}</p></div>${action}</div>`;
const panel = (title,html,action='') => `<section class="card"><div class="panel-head"><h2>${title}</h2>${action}</div>${html}</section>`;
const opts = (items,value) => items.map(([id,label]) => `<option value="${escape(id)}" ${value === id ? 'selected' : ''}>${escape(label)}</option>`).join('');
const paperOpts = selected => opts(catalog.papers.filter(p => p.kind === 'paper').map(p => [p.code,`${p.code} · ${p.name}`]),selected);
const field = (label,name,value,type='text',attributes='') => `<label class="field">${label}<input name="${name}" type="${type}" value="${escape(value)}" ${attributes}></label>`;
const select = (label,name,options) => `<label class="field">${label}<select name="${name}">${options}</select></label>`;
const lessonPool = () => catalog.lessons.filter(l => l.codes === 'GA' || l.codes.includes(state.profile.paper));
const lessonById = id => catalog.lessons.find(l => l.id === id);
const liveAttempts = () => state.attempts.filter(row => row.status !== 'skipped');
const accuracy = rows => rows.length ? Math.round(rows.filter(a => a.status === 'correct').length*100/rows.length)+'%' : '—';
const dueLessons = () => lessonPool().filter(l => state.reviews[l.id] && state.reviews[l.id].due <= state.today);
const activeSets = mode => state.sets.filter(set => set.mode === mode);
const prettyDate = date => new Date(date+'T12:00:00+05:30').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'});
const scoreText = score => Number(score.toFixed(2));
const routeArgument = () => location.hash.slice(1).split('/')[1] ?? '';

function toast(text) {
  clearTimeout(localToast);
  $('toast').textContent = text;
  localToast = setTimeout(() => { $('toast').textContent = ''; },4100);
}

async function api(path,data) {
  const response = await fetch('/api/'+path,data === undefined ? {} : {
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'Could not reach the study server.');
  return result;
}

async function refresh() { state = await api('state'); }
async function guest() {
  if (!state.account) { await api('guest',{}); await refresh(); }
}
function go(target) {
  if (location.hash === '#'+target) render();
  else location.hash = target;
}
function shell() {
  $('sidebar').innerHTML = `<a class="brand" href="#dashboard"><span class="brand-logo">${icon('orbit')}</span><span><strong>Mission AIR 1</strong><small>GATE 2027</small></span></a>`
    + groups.map(([name,items]) => `<nav class="nav-section" aria-label="${name}"><div class="nav-label">${name}</div>${items.map(([key,label,glyph]) =>
      `<a class="nav-link" href="#${key}" ${key === route ? 'aria-current="page"' : ''}>${icon(glyph)}${label}</a>`).join('')}</nav>`).join('');
  $('topbar').innerHTML = `<div class="row"><button class="icon-button menu" aria-label="Open navigation" aria-expanded="false" data-action="menu">${icon('menu')}</button><span class="top-title">${allRoutes[route]?.title ?? 'Workspace'}</span></div>
    <div class="top-actions"><button class="search-trigger" data-action="search" aria-label="Search workspace">${icon('search')}<span>Search workspace</span><kbd>/</kbd></button>
    <button class="icon-button" aria-label="Toggle color theme" data-action="theme">${icon(document.documentElement.dataset.theme === 'dark' ? 'sun':'moon')}</button>
    <button class="avatar" data-action="${state.account ? 'profile' : 'account'}" aria-label="${state.account ? 'Profile and settings':'Sign in or create account'}">${escape(state.profile.name?.[0]?.toUpperCase() || state.account?.[0]?.toUpperCase() || 'G')}</button></div>`;
}
function lessonRow(lesson, to='classroom') {
  const evidence = state.topicStats[lesson.id];
  let label = 'Start lesson';
  if (state.reviews[lesson.id]?.due <= state.today) label = 'Review due';
  else if (evidence?.total >= 3 && evidence.recent.slice(-3).every(Boolean)) label = 'Strong recall';
  else if (evidence) label = 'Practicing';
  else if (state.completed[lesson.id]) label = 'Lesson completed';
  return `<a class="list-row" href="#${to}/${lesson.id}"><span class="row">${symbol('book')}<span><strong>${lesson.title}</strong><small>${lesson.subject}</small></span></span>${badge(label,state.completed[lesson.id] ? 'good' : '')}</a>`;
}
function taskRows() {
  if (!state.tasks.length) return empty('No tasks are scheduled for this date.',ru('settings','Update your target date','text-link'));
  return list(state.tasks.map(task => `<div class="list-row"><span class="row">${symbol(task.type === 'lesson' ? 'book' : task.type === 'review' ? 'repeat' : 'target')}<span><strong>${ru(task.type === 'lesson' ? 'classroom/'+task.topic : task.type === 'review' ? 'revision' : 'practice/'+task.topic,task.title)}</strong><small>${escape(task.reason)} · ${task.minutes} min</small></span></span>
    <label title="Mark task complete"><input type="checkbox" aria-label="Mark ${escape(task.title)} ${task.type} complete" data-task="${escape(task.id)}" ${task.done ? 'checked' : ''}></label></div>`));
}
function dashboard() {
  const cursor = lessonPool().find(item => !state.completed[item.id]) ?? lessonPool()[0];
  const attempts = liveAttempts();
  const done = lessonPool().filter(l => state.completed[l.id]).length;
  const minutes = state.logs.filter(log => log.day === state.today).reduce((sum,log) => sum+log.minutes,0);
  const countdown = Math.max(0, Math.ceil((Date.parse(state.profile.examDate)-Date.parse(state.today))/86400000));
  const date = new Date(state.today+'T12:00:00+05:30').toLocaleDateString('en-IN',{ weekday:'long',month:'long',day:'numeric',timeZone:'Asia/Kolkata' });
  return head(state.profile.name ? `Welcome, ${escape(state.profile.name)}` : 'Your study dashboard',
    `${escape(date)} · GATE ${escape(state.profile.paper)}`,ru('planner','Study planner →','button secondary'))+
    `<section class="hero"><img class="hero-art" src="/mission.webp" alt=""><div class="hero-body"><p class="eyebrow">Your next lesson</p><h2>${cursor.title}</h2><p>${cursor.concept}</p>${ru('classroom/'+cursor.id,'Open classroom →','button')}</div></section>
    <dl class="stats">${[
      ['calendar','', 'Days to study target', countdown],
      ['book','teal','Lessons completed',`${done}/${lessonPool().length}`],
      ['target','pink','Practice accuracy',accuracy(attempts)],
      ['timer','amber','Study minutes today',minutes],
    ].map(([glyph,tone,label,value]) => `<div class="card metric">${symbol(glyph,tone)}<div><dt>${label}</dt><dd>${value}</dd></div></div>`).join('')}</dl>
    <div class="columns"><div class="stack">${panel('Today’s study plan',taskRows(),ru('planner','View plan →','text-link'))}${panel('Continue learning',list(lessonPool().slice(0,3).map(l => lessonRow(l))),ru('learning','All lessons →','text-link'))}</div>
    <div class="stack">${panel('Study tools',list([['practice','target','Adaptive practice','Questions chosen from your recent work'],['revision','repeat','Spaced revision',`${dueLessons().length} topics due`],['tutor','sparkle','Personal tutor',state.model ? 'Bring a doubt or share your reasoning' : 'Worked examples and study guidance']].map(([to,glyph,title,sub]) => `<a class="list-row" href="#${to}"><span class="row">${symbol(glyph)}<span><strong>${title}</strong><small>${sub}</small></span></span>${icon('arrow')}</a>`)))}
    ${panel('This week',weekBars(),ru('analytics','See activity →','text-link'))}
    ${!state.account || state.account === 'guest' ? panel('Keep your progress', '<p class="sub">Create an account to reopen your workspace on another device.</p>',button('Account','account')) : ''}</div></div>`;
}
function weekBars() {
  const base = Date.parse(state.today);
  return `<div class="bars">${Array.from({length:7},(_,i) => {
    const date = new Date(base-(6-i)*86400000).toISOString().slice(0,10);
    const amount = state.logs.filter(log => log.day === date).reduce((sum,log) => sum+log.minutes,0);
    const name = new Date(date+'T12:00:00Z').toLocaleDateString('en-IN',{weekday:'short',timeZone:'Asia/Kolkata'});
    return `<div class="bar"><b>${amount}</b><progress aria-label="${name} study minutes" value="${amount}" max="${Math.max(state.profile.minutes,amount)}"></progress>${name}</div>`;
  }).join('')}</div><p class="sub">Minutes logged per day</p>`;
}
function learning() {
  return head('My Learning','Work through the lessons available for your selected paper.')+panel('Lesson library',list(lessonPool().map(l => lessonRow(l))),ru('syllabus','Official syllabus →','text-link'));
}
function syllabus() {
  const selected = catalog.papers.find(p => p.code === routeArgument()) ?? catalog.papers.find(p => p.code === state.profile.paper);
  const sections = catalog.papers.filter(p => p.kind === 'section' && p.code.startsWith(selected.code));
  const relevant = catalog.lessons.filter(l => l.codes === 'GA' || l.codes.includes(selected.code));
  const ga = catalog.papers.find(p => p.code === 'GA');
  return head('Official syllabus','Revised GATE 2027 syllabus documents published by IIT Madras.',link(catalog.official.syllabus,'Source','button secondary'))+
    `<div class="columns"><div class="stack">${panel(escape(selected.name), `<div class="form">${select('GATE paper','syllabusPaper',paperOpts(selected.code))}<div class="row">${link(selected.url,'Download syllabus','button')}${link(ga.url,'General Aptitude syllabus','button secondary')}</div></div>
      ${sections.length ? `<hr>${list(sections.map(p => `<div class="list-row"><strong>${escape(p.code)} · ${escape(p.name)}</strong>${link(p.url,'PDF','text-link')}</div>`))}` : ''}`)}</div>
      ${panel('In-app lessons',`<p class="sub">The library covers selected topics. The official PDF has the complete syllabus.</p><hr>${selected.code === state.profile.paper ? list(relevant.map(l => lessonRow(l))) : ru('settings','Change your active paper to open these lessons →','text-link')}`)}</div>`;
}
const teachingModes = [['concept','Start with the concept'],['example','Worked example first'],['formula','Formula first'],['recall','Quick recall']];
function classroom() {
  const pool = lessonPool();
  const lesson = pool.find(l => l.id === routeArgument()) ?? pool[0];
  const parts = {
    concept:['Principle',lesson.concept], example:['Worked example',lesson.example],
    formula:['Formula',lesson.formula], recall:['Retrieval prompt',lesson.recall],
  };
  const [label,text] = parts[lessonMode];
  const pieces = [
    [label,text,lessonMode === 'formula'],
    ...[['Principle',lesson.concept],['Formula',lesson.formula,true],['Worked example',lesson.example]].filter(part => part[0] !== label),
    ['Common mistake',lesson.mistake],
  ];
  const speechButton = 'speechSynthesis' in window ? button('Read lesson aloud','speak','secondary',topicAttr(lesson.id)) : '';
  return head('Classroom', 'Guided lessons with worked examples and a retrieval check.')+`<div class="columns"><div class="stack">
    ${panel(lesson.title,`<div class="lesson"><div class="split">${select('Topic','classroomTopic',opts(pool.map(l=>[l.id,l.title]),lesson.id))}${select('Teaching view','teachingMode',opts(teachingModes,lessonMode))}</div>
    ${pieces.map(([title,body,formula]) => `<div><h3>${title}</h3>${formula ? `<code class="formula">${escape(body)}</code>` : `<p>${escape(body)}</p>`}</div>`).join('')}
    <div><h3>Check your understanding</h3><p>${lesson.recall}</p><div class="row">${button('Try checkpoint','practice','',topicAttr(lesson.id))}
    ${button(state.completed[lesson.id] ? 'Undo lesson completion' : 'Mark lesson read','lesson','secondary',topicAttr(lesson.id))}${speechButton}</div></div></div>`,badge(lesson.subject))}
    </div><div class="stack">${panel('Ask the teacher',chatBox('classroom',lesson.id))}${panel('Study material',list([
      ru('notes/'+lesson.id,'Write a note →','list-row'),ru('flashcards/'+lesson.id,'Recall the formula →','list-row'),
      link(catalog.official.syllabus,'Official paper coverage','list-row'),
    ]))}</div></div>`;
}
function chatBox(mode,topic='') {
  const messages = state.chats.filter(turn => turn.mode === mode && turn.topic === topic);
  const history = messages.length ? `<div class="chat">${messages.map(turn => `<div class="bubble ${turn.role === 'user' ? 'user':''}"><strong>${turn.role === 'user' ? 'You':'Teacher'}</strong>${escape(turn.text)}</div>`).join('')}</div>` : '';
  if (!state.model) return history+empty('Live tutoring is unavailable in this deployment. Guided lessons, practice feedback, and study recommendations are available.');
  return history+`<form class="form" data-form="chat" data-mode="${mode}" data-topic="${escape(topic)}"><label class="field">What have you tried?<textarea name="message" required maxlength="3000" placeholder="Share your reasoning or where you got stuck."></textarea></label><div><button class="button">Ask ${mode === 'classroom' ? 'teacher' : 'tutor'}</button></div></form>`;
}
function weakTopics() {
  return lessonPool().filter(l => state.topicStats[l.id]).sort((a,b) => {
    const recent = id => state.topicStats[id].recent;
    const ratio = id => recent(id).filter(Boolean).length/recent(id).length;
    return ratio(a.id)-ratio(b.id);
  });
}
function recommendations() {
  const due = dueLessons();
  const weak = weakTopics().find(l => state.topicStats[l.id].recent.some(answer => !answer));
  return list([
    ...(due[0] ? [`<a class="list-row" href="#revision"><span><strong>Recall ${due[0].title}</strong><small>Scheduled review is due.</small></span>${icon('arrow')}</a>`] : []),
    ...(weak ? [`<a class="list-row" href="#practice/${weak.id}"><span><strong>Practice ${weak.title}</strong><small>${accuracy(state.attempts.filter(a => a.topic === weak.id && a.status !== 'skipped'))} accuracy over ${state.topicStats[weak.id].total} answers.</small></span>${icon('arrow')}</a>`] : []),
    `<a class="list-row" href="#practice"><span><strong>Try a mixed practice set</strong><small>Use recent answers to guide your next set.</small></span>${icon('arrow')}</a>`,
  ]);
}
function tutor() {
  return head('Personal Tutor','Ask for a hint, show your reasoning, or review a mistake.')+`<div class="columns">${panel('Tutor conversation',chatBox('tutor'))}${panel('Recommended next steps',recommendations())}</div>`;
}
function sessionRows(mode) {
  const sets = mode === 'mini' ? state.sets.filter(set => set.mode !== 'practice') : activeSets(mode);
  return sets.length ? list(sets.map(set => `<a class="list-row" href="#${mode === 'mini' ? 'mock':'practice'}/set-${set.id}">
    <span><strong>${set.exam ? `GATE ${set.exam.year} · ${set.exam.id}` : `${set.count} questions`}</strong><small>${set.submitted ? new Date(set.submitted).toLocaleDateString('en-IN') : 'In progress'}</small></span>
    ${badge(set.submitted ? `${scoreText(set.score)} / ${set.maximum}` : 'Resume',set.submitted ? 'good':'warn')}</a>`)) : empty('Your saved sessions will appear here.');
}
function practice(mode) {
  const mock = mode === 'mini';
  if (routeArgument().startsWith('set-')) return questionPage(runningSet);
  const requested = lessonById(routeArgument());
  return head(mock ? 'Mock Tests':'Practice Arena', mock ? 'Take a timed mini mock or a full-length archived GATE paper.' : 'Adaptive original questions for your paper.')+`<div class="columns">
    ${panel(mock ? 'Timed mini mock':'Build a practice set',`<p class="muted">${mock ? 'Eight questions in 18 minutes. The timer continues if you leave the page. Use official mocks for a full-length simulation.' : 'Choose a topic or mix topics. Recent results guide selection and difficulty. Solutions unlock after submission.'}</p>
    <form class="form" data-form="start" data-mode="${mode}">${!mock ? select('Focus topic','topic',opts([['','Adaptive mix'],...lessonPool().map(l => [l.id,l.title])],requested?.id ?? '')) : ''}
    <div class="row"><button class="button">Start ${mock ? 'mini mock':'practice'}</button>${mock ? link('https://gate2027.iitm.ac.in/mock_test_links','Official mock links','button secondary') : ''}</div></form>`)}
    ${panel(mock ? 'Mock history':'Practice history',sessionRows(mode))}</div>${mock ? `<div class="section">${officialMockOptions()}</div>` : ''}`;
}
function officialMockOptions() {
  const exams = catalog.exams.filter(exam => exam.paper === state.profile.paper);
  return panel('Full-length official simulations',exams.length ? `<p class="sub">Use the linked master paper alongside the response sheet. Each session has 65 questions, 100 marks and a 180-minute timer.</p><hr>`+
    list(exams.map(exam => `<div class="list-row"><span><strong>GATE ${exam.year} · ${exam.id}</strong><small>Official master paper and answer key</small></span>
      <div class="row">${link(exam.paperUrl,'Question paper','text-link')}${button('Start full test','official-test','',`data-exam="${exam.id}"`)}</div></div>`))
    : empty('No full-length keyed simulation is available for your active paper.',link(catalog.official.archive,'Browse official papers','text-link')));
}
function answerLabel(q,value) {
  if (value == null || value === '' || (Array.isArray(value) && !value.length)) return 'Unanswered';
  return Array.isArray(value) ? value.map(index => q.options[index]).filter(Boolean).join(' · ') : value;
}
function correctLabel(q) {
  if (q.key === 'all') return 'Marks to all';
  if (q.type === 'NAT') {
    const ranges = Array.isArray(q.key[0]) ? q.key : [q.key];
    return ranges.map(([min,max]) => min === max ? min : `${min} to ${max}`).join(' or ');
  }
  return q.key.map(i => q.options[i]).join(' · ');
}
function questionPage(set) {
  if (!set) return '<p class="loading">Loading session…</p>';
  if (set.submitted) {
    const score = set.results.reduce((sum,row) => sum+row.thirds,0)/3;
    const attempted = set.results.filter(row => row.status === 'correct' || row.status === 'incorrect');
    const max = set.questions.reduce((sum,q) => sum+q.marks,0);
    const subjects = [...new Set(set.questions.map(q => q.subject))];
    return head('Session report',`${attempted.length} scored responses · ${accuracy(attempted)} accuracy · ${set.results.filter(row => row.status === 'skipped').length} unattempted`,ru(route,'Back to sessions','button secondary'))+
      `<div class="split">${panel('Raw marks',`<div class="timer">${scoreText(score)} / ${max}</div><p class="sub">MCQ penalty: ${scoreText(-set.results.filter(row => row.thirds < 0).reduce((sum,row) => sum+row.thirds,0)/3)} marks</p>`)}
      ${panel('Subject performance',list(subjects.map(subject => {
        const rows = attempted.filter(row => set.questions[row.index].subject === subject);
        return `<div class="list-row"><strong>${escape(subject)}</strong>${badge(accuracy(rows))}</div>`;
      })))}</div>
      <div class="section">${panel(set.exam ? 'Official answer key' : 'Detailed solutions',set.questions.map((q,i) => {
        const row = set.results[i];
        return `<div class="result" id="result-${i}"><div class="panel-head"><h3>${i+1}. ${escape(q.prompt)}</h3>${badge(row.status,row.status === 'correct' ? 'good' : row.status === 'incorrect' ? 'bad' : 'warn')}</div>
        <p class="sub">Your answer: ${escape(answerLabel(q,row.answer))} · Time: ${row.seconds} s</p><p><strong>Key:</strong> ${escape(correctLabel(q))}</p><p>${escape(q.solution)}</p>
        ${q.formula ? `<code class="formula">${escape(q.formula)}</code><p class="sub">${escape(q.detail)}</p>` : ''}</div>`;
      }).join(''),set.exam ? link(set.exam.keyUrl,'Published key PDF','text-link') : '')}</div>`;
  }
  const q = set.questions[set.index];
  const selected = set.answers[set.index];
  const qInput = q.type === 'NAT'
    ? field('Numerical answer','numeric',selected,'text','inputmode="decimal" maxlength="40" autocomplete="off"')
    : list(q.options.map((value,i) => `<label class="option"><input name="answer" value="${i}" type="${q.type === 'MCQ' ? 'radio':'checkbox'}" ${selected?.includes(i) ? 'checked':''}><span>${escape(value)}</span></label>`));
  const asAnswer = value => value != null && value !== '' && (!Array.isArray(value) || value.length);
  return head(set.exam ? `GATE ${set.exam.year} · ${set.exam.id}` : set.mode === 'mini' ? 'Timed mini mock':'Practice session',
    `Question ${set.index+1} of ${set.questions.length} · ${set.exam ? 'Official master paper':'Original practice'}`,
    set.exam ? link(set.exam.paperUrl,'Open question paper','button secondary') : '')+
    `<div class="stage"><section class="card"><div class="panel-head"><h2>${escape(q.topicTitle)}</h2>${badge(q.type+' · '+q.marks+' mark'+(q.marks === 1 ? '':'s'))}</div>
    <p>${escape(q.prompt)}</p><form id="answerForm" class="form" data-form="response">${qInput}
    <div class="row"><button class="button">${set.index === set.questions.length-1 ? 'Save response':'Save and next'}</button>
    ${button('Clear','clear-answer')}${button(set.review[set.index] ? 'Remove review mark':'Mark for review','mark-answer')}</div></form></section>
    <div class="stack">${panel('Session navigation',`${set.deadline ? '<div class="timer" id="countdown" aria-label="Time remaining"></div>' : ''}<div class="question-map">${set.questions.map((_,i) =>
      `<button data-action="question" data-next="${i}" aria-label="Save and go to question ${i+1}" ${set.index === i ? 'aria-current="step"' : ''} class="${set.review[i] ? 'marked' : asAnswer(set.answers[i]) ? 'answered' : ''}">${i+1}</button>`).join('')}</div>
      <p class="sub">Green answered · Amber marked</p><hr>${button('Submit session','submit-set','')}`)}
      ${panel('Calculator',calculator('session'))}</div></div>`;
}
function planner() {
  const due = dueLessons().length;
  return head('Study Planner',`Daily budget: ${state.profile.minutes} minutes · Target: ${prettyDate(state.profile.examDate)}`,ru('settings','Edit availability','button secondary'))+
    `<div class="columns"><div class="stack">${panel('Today’s tasks',taskRows(),badge(due+' due','warn'))}
    ${panel('Study journal',`<form class="form" data-form="journal"><label class="field">Reflection<textarea name="text" required maxlength="1600" placeholder="What became clearer today?"></textarea></label><div><button class="button">Save reflection</button></div></form>${state.journal.length ? '<hr>'+list(state.journal.slice(0,5).map(entry => `<article class="card"><p class="sub">${prettyDate(entry.date)}</p><p>${escape(entry.text)}</p></article>`)) : ''}`)}</div>
    <div class="stack">${panel('Focus session',`<p id="focus-clock" class="timer"></p><div class="row">${button('Start 25 min','focus','')}${button('Reset','focus-reset')}${button('Log completed session','focus-log')}</div>`)}
    ${panel('Log study time',`<form class="form" data-form="time">${field('Minutes studied','minutes','','number','required min="1" max="480"')}<div><button class="button">Log time</button></div></form>`)}
    ${panel('How tasks are chosen','<p>Reviews due today get priority. Recent misses influence topic order. The plan interleaves a second topic when time allows, reserves a short break in longer budgets, and uses Sunday as a lighter buffer day.</p>')}</div></div>`;
}
function notes() {
  const lesson = lessonPool().find(l => l.id === routeArgument()) ?? lessonPool()[0];
  return head('Notes & Formulas','Keep your own explanations beside the lesson formulas.',button('Print notes','print'))+`<div class="columns">
    ${panel('Personal notes',`<div class="form">${select('Topic','notesTopic',opts(lessonPool().map(l => [l.id,l.title]),lesson.id))}
    <form class="form" data-form="note" data-topic="${lesson.id}"><label class="field">${lesson.title}<textarea name="text" maxlength="12000" rows="9" placeholder="Summarize the method in your own words.">${escape(state.notes[lesson.id] || '')}</textarea></label>
    <div><button class="button">Save note</button></div></form></div>`)}
    ${panel('Formula reference',list(lessonPool().map(l => `<details class="card" ${l.id === lesson.id ? 'open':''}><summary>${l.title}</summary><code class="formula">${escape(l.formula)}</code></details>`)))}</div>`;
}
function cards(reviews) {
  const lessons = reviews ? lessonPool().filter(l => state.reviews[l.id]) : lessonPool();
  const due = dueLessons();
  const active = lessons.find(l => l.id === routeArgument()) ?? (reviews ? due[0] : lessons[0]);
  const reveal = active && recalled.has(active.id);
  const review = active && state.reviews[active.id];
  const routeName = reviews ? 'revision':'flashcards';
  const upcoming = lessons.filter(l => state.reviews[l.id]).sort((a,b) => state.reviews[a.id].due.localeCompare(state.reviews[b.id].due));
  return head(reviews ? 'Revision Center':'Flashcards',reviews ? 'Review topics after delays based on your answers and recall ratings.' : 'Recall the idea before turning the card over.')+`<div class="columns">
    ${panel(reviews ? 'Recall due' : 'Active recall',active ? `<div class="form">${!reviews ? select('Topic','cardTopic',opts(lessons.map(l => [l.id,l.title]),active.id)) : ''}
      <h3>${active.title}</h3><p>${escape(active.recall)}</p>
      ${reveal ? `<p>${escape(active.concept)}</p><code class="formula">${escape(active.formula)}</code>
      ${review ? `<div class="row">${button('I recalled it','review-good','',topicAttr(active.id))}${button('I need another pass','review-again','secondary',topicAttr(active.id))}</div>` : ru('classroom/'+active.id,'Open full lesson →','text-link')}`
      : `<div>${button('Reveal explanation','reveal','',topicAttr(active.id))}</div>`}</div>` : empty('No topics are due right now. Read a lesson or answer a question to schedule a review.',ru('learning','Open lessons','text-link')))}
    ${panel('Scheduled reviews',upcoming.length ? list(upcoming.map(l => `<a class="list-row" href="#${routeName}/${l.id}"><strong>${l.title}</strong>${badge(prettyDate(state.reviews[l.id].due),state.reviews[l.id].due <= state.today ? 'warn':'')}</a>`)) : empty('No reviews scheduled yet.'))}</div>`;
}
function mistakes() {
  const misses = state.attempts.filter(a => a.status === 'incorrect').slice().reverse();
  return head('Mistake Notebook','Revisit incorrect answers and open the original worked solutions.')+
    panel('Incorrect answers',misses.length ? list(misses.map(miss => {
      const topic = lessonById(miss.topic);
      const set = state.sets.find(item => item.id === miss.set);
      const target = `${set?.mode === 'mini' ? 'mock':'practice'}/set-${miss.set}`;
      return `<div class="list-row"><span><strong>${escape(topic.title)}</strong><small>${prettyDate(miss.day)} · Question ${miss.index+1}</small></span>${ru(target,'View solutions →','text-link')}</div>`;
    })) : empty('Incorrect attempts will be collected here.',ru('practice','Try a practice set','text-link')));
}
function analytics() {
  const attempts = liveAttempts();
  const ranked = weakTopics();
  return head('Performance','See what your attempts and study logs show.')+
    `<div class="split">${panel('Study activity',weekBars())}${panel('Answer accuracy',`<div class="timer">${accuracy(attempts)}</div><p class="sub">${attempts.length} answered questions for GATE ${state.profile.paper} · ${state.streak} day streak</p>`)}</div>
    <div class="section">${panel('Topic performance',ranked.length ? list(ranked.map(l => {
      const s = state.topicStats[l.id];
      return `<div class="list-row"><span><strong>${l.title}</strong><small>${s.total} answered · ${Math.round(s.seconds/s.total)} s average</small></span>${badge(Math.round(100*s.right/s.total)+'%')}</div>`;
    })) : empty('Complete a session to see topic accuracy.'))}</div>`;
}
function mentor() {
  return head('Study Mentor','Recommendations follow your attempts and spaced-review dates.')+
    `<div class="columns">${panel('Next study steps',recommendations())}${panel('Set a realistic target',`<p>Use a short mixed set to sample what you can recall under time pressure. Review the lowest-accuracy topic, then try a new question on the same concept.</p>
    <p class="sub">Study targets are planning inputs. Admissions and ranks depend on official results.</p>`)}</div>`;
}
function calculator(id) {
  return `<form data-form="calc" class="form" data-output="calc-${id}">${field('Value','number','','number','required step="any"')}
    ${select('Operation','op',opts([['add','Add'],['subtract','Subtract'],['multiply','Multiply'],['divide','Divide'],['power','Power'],['sqrt','Square root'],['ln','Natural logarithm'],['sin','Sine (degrees)'],['cos','Cosine (degrees)'],['tan','Tangent (degrees)']], 'add'))}
    ${field('Second operand (binary operations)','second','','number','step="any"')}<div><button class="button secondary">Calculate</button></div><output id="calc-${id}" role="status"></output></form>`;
}
function labs() {
  return head('Interactive Lab','Change the inputs and inspect the computed results.')+
    `<div class="columns">${panel('2 × 2 linear transformation',`<form data-form="matrix" class="form"><div class="split">${field('a','a',3,'number','required step="any"')}${field('b','b',2,'number','required step="any"')}${field('c','c',4,'number','required step="any"')}${field('d','d',1,'number','required step="any"')}</div>
    <p class="sub">The determinant ad − bc gives the signed area scale factor of the transformation.</p><div><button class="button">Compute determinant</button></div><output id="matrix-result" role="status"></output></form>`)}${panel('Scientific calculator',calculator('lab'))}</div>`;
}
function pyq() {
  return head('Past Papers','Open official examination papers and published answer keys.')+
    `<div class="columns">${panel('Official archive',`<p>Use the organizing institute’s archive to select a year, paper and answer key.</p><div class="row">${link(catalog.official.archive,'IIT Madras paper archive','button')}${link(catalog.official.keys,'2026 papers and keys','button secondary')}${link(catalog.official.older,'Older official archives','button secondary')}</div>`)}
    ${officialMockOptions()}${panel('Review a past paper',`<p>Pair the question paper with its matching official key and session. For NAT questions, the key may specify an accepted range. Record questions you want to revisit in your notes.</p>${ru('notes','Open notes →','text-link')}`)}</div>`;
}
function info() {
  return head('GATE 2027 Information','Official announcements and preparation references from IIT Madras.')+
    `<div class="columns">${panel('Published exam dates',`<p>6, 7, 13, 14, 20 and 21 February 2027. Dates are subject to change. Use your assigned session to set your planning deadline.</p>${link(catalog.official.dates,'Important dates','button secondary')}`)}
    ${panel('Official references',list([
      [catalog.official.syllabus,'Test papers and syllabus'],[catalog.official.pattern,'Exam pattern and marking'],[catalog.official.notices,'Announcements'],
      [catalog.official.home+'eligibility_criteria','Eligibility'],[catalog.official.home+'faqs','Frequently asked questions'],
    ].map(([url,title]) => link(url,title,'list-row'))))}</div>`;
}
function college() {
  return head('Admissions','Use official admissions criteria and counselling information.')+`<div class="cards">
    ${[[catalog.official.iitm,'IIT Madras','M.Tech programmes and admissions'],[catalog.official.iisc,'IISc Bengaluru','Research and postgraduate admissions'],[catalog.official.ccmt,'CCMT','Participating institutes and counselling']].map(([url,title,description]) => panel(title,`<p>${description}</p>${link(url,'Official admissions page','button secondary')}`)).join('')}</div>
    <div class="section">${empty('This workspace does not have verified cutoff data for a college or rank estimate.')}</div>`;
}
function settings() {
  const p = state.profile;
  return head('Profile & Settings','Set your paper, study budget and preparation goals.')+
    `<div class="columns">${panel('Study profile',`<form class="form" data-form="profile"><div class="split">
      ${field('Name','name',p.name,'text','maxlength="60"')}${field('Engineering branch','branch',p.branch,'text','maxlength="100"')}
      ${select('GATE paper','paper',paperOpts(p.paper))}${select('Level','level',opts([['beginner','Beginner'],['intermediate','Intermediate'],['advanced','Advanced']],p.level))}
      ${field('Daily available minutes','minutes',p.minutes,'number','min="15" max="480" required')}${field('Target exam date','examDate',p.examDate,'date','required')}
      ${field('Target score','score',p.score,'number','min="0" max="1000"')}${field('Target rank','rank',p.rank,'number','min="1"')}
      ${field('Strong subjects, comma-separated','strong',p.strong)}${field('Weak subjects, comma-separated','weak',p.weak)}
      ${select('Tutor language','language',opts(['English','Hindi','Hinglish'].map(l => [l,l]),p.language))}
      ${field('Target institute or PSU','target',p.target,'text','maxlength="150"')}</div>
      <div><button class="button">Save profile</button></div></form>`)}
      ${panel('Account',state.account && state.account !== 'guest'
        ? `<p class="muted">Signed in as ${escape(state.account)}.</p>${button('Sign out','logout')}`
        : `<p class="muted">Save this workspace to an account for access on another device.</p>${button('Sign in or create account','account','')}`)}</div>`;
}
const pages = { dashboard,learning,syllabus,classroom,tutor,practice:()=>practice('practice'),pyq,mock:()=>practice('mini'),
  planner,notes,flashcards:()=>cards(false),revision:()=>cards(true),mistakes,labs,analytics,mentor,college,info,settings };

function render() {
  route = location.hash.slice(1).split('/')[0] || 'dashboard';
  if (!(route in allRoutes) || !Object.hasOwn(allRoutes,route)) route = 'dashboard';
  closeMenu();
  shell();
  document.title = `${allRoutes[route].title} | Mission AIR 1`;
  view.innerHTML = pages[route]();
  tick();
}
async function navigate() {
  const hash = location.hash;
  const id = routeArgument().match(/^set-([a-f0-9]{24})$/)?.[1];
  runningSet = null;
  if (id && ['practice','mock'].includes(hash.slice(1).split('/')[0])) {
    view.innerHTML = '<p class="loading">Loading session…</p>';
    try {
      const data = await api('set/'+id);
      if (location.hash !== hash) return;
      runningSet = data;
    } catch (error) {
      if (location.hash !== hash) return;
      render();
      view.innerHTML = `<div class="card"><h1>Session unavailable</h1><p>${escape(error.message)}</p>${ru(route,'Back to sessions','button secondary')}</div>`;
      return;
    }
  }
  render();
  view.focus({preventScroll:true});
  window.scrollTo(0,0);
}
function closeMenu() {
  $('sidebar').classList.remove('open');
  $('overlay')?.remove();
  document.querySelector('[data-action="menu"]')?.setAttribute('aria-expanded','false');
}
function showDialog(title,html) {
  modal.innerHTML = `<div class="panel-head"><h2>${title}</h2><button class="icon-button" aria-label="Close dialog" data-action="close-dialog">${icon('close')}</button></div>${html}`;
  if (!modal.open) modal.showModal();
  modal.querySelector('input')?.focus();
}
function account(type='register') {
  showDialog(type === 'register' ? 'Create your study account':'Sign in', `<form class="form" data-form="${type}">
    ${field('Email','email','','email','required maxlength="254" autocomplete="email"')}
    ${field('Password','password','','password',`required minlength="10" maxlength="128" autocomplete="${type === 'register' ? 'new-password':'current-password'}"`)}
    <p class="sub">${type === 'register' ? 'Use at least 10 characters. Your current guest progress is linked to the new account.' : 'Sign in to reopen your saved study workspace.'}</p>
    <div class="row"><button class="button">${type === 'register' ? 'Create account':'Sign in'}</button>${button(type === 'register' ? 'Sign in instead':'Create an account',type === 'register' ? 'signin':'account')}</div></form>`);
}
function searchResults(query) {
  const valid = query.trim().toLowerCase();
  if (!valid) return empty('Search lessons, formulas, official papers, or personal notes.');
  const items = [
    ...lessonPool().flatMap(l => [
      [l.title,l.subject+' '+l.formula,'classroom/'+l.id,'Lesson'],
      ...(state.notes[l.id] ? [[l.title,state.notes[l.id],'notes/'+l.id,'Your note']] : []),
    ]),
    ...catalog.papers.filter(p => p.kind === 'paper').map(p => [p.code,p.name,'syllabus/'+p.code,'Syllabus']),
  ].filter(([title,text]) => `${title} ${text}`.toLowerCase().includes(valid)).slice(0,25);
  return items.length ? list(items.map(([title,text,url,type]) => `<a class="list-row" href="#${url}"><span><strong>${escape(title)}</strong><small>${escape(text.slice(0,120))}</small></span>${badge(type)}</a>`)) : empty('No matching results.');
}
function search() {
  showDialog('Search workspace',`<div class="form">${field('Search','globalSearch','','search','placeholder="e.g. matrices or DA" autocomplete="off"')}<div id="search-results">${searchResults('')}</div></div>`);
}
function sessionAnswer() {
  const data = new FormData($('answerForm'));
  return runningSet.questions[runningSet.index].type === 'NAT' ? data.get('numeric') : data.getAll('answer').map(Number);
}
async function saveResponse(next,extras={}) {
  runningSet = await api('response',{id:runningSet.id,index:runningSet.index,next,answer:sessionAnswer(),...extras});
  if (runningSet.submitted) await refresh();
  render();
}
async function submitSet() {
  if (!runningSet || runningSet.submitted) return;
  runningSet = await api('submit',{id:runningSet.id});
  await refresh();
  render();
}
function duration(ms) {
  const seconds = Math.ceil(Math.max(0,ms)/1000);
  return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
}
let finishing = false;
let timeRetryAt = 0;
function tick() {
  const countdown = $('countdown');
  if (countdown && runningSet?.deadline && !runningSet.submitted) {
    countdown.textContent = duration(runningSet.deadline-Date.now());
    if (Date.now() >= runningSet.deadline && Date.now() >= timeRetryAt && !finishing) {
      finishing = true;
      submitSet().catch(error => { timeRetryAt = Date.now()+5000; toast(error.message); })
        .finally(() => { finishing = false; });
    }
  }
  if ($('focus-clock')) $('focus-clock').textContent = focusUntil ? duration(focusUntil-Date.now()) : duration(focusDuration*60000);
}
function calculate(data) {
  const x = Number(data.number);
  const y = Number(data.second);
  const binary = ['add','subtract','multiply','divide','power'].includes(data.op);
  if (binary && data.second === '') return 'Enter the second operand.';
  const radians = x/180*Math.PI;
  const values = { add:x+y, subtract:x-y, multiply:x*y, divide:x/y, power:x**y, sqrt:Math.sqrt(x),
    ln:Math.log(x),sin:Math.sin(radians),cos:Math.cos(radians),tan:Math.abs(Math.cos(radians)) < 1e-14 ? NaN : Math.tan(radians) };
  const value = values[data.op];
  return Number.isFinite(value) ? `Result: ${Number(value.toPrecision(12))}` : 'This result is undefined or outside the supported numerical range.';
}
const actions = {
  menu(btn) {
    if ($('sidebar').classList.contains('open')) return closeMenu();
    $('sidebar').classList.add('open');
    btn.setAttribute('aria-expanded','true');
    const backdrop = document.createElement('button');
    backdrop.className = 'overlay';
    backdrop.id = 'overlay';
    backdrop.dataset.action = 'close-menu';
    backdrop.setAttribute('aria-label','Close navigation');
    document.body.append(backdrop);
    $('sidebar').querySelector('[aria-current=page]')?.focus();
  },
  'close-menu':closeMenu, profile:()=>go('settings'), account:()=>account(), signin:()=>account('login'),
  'close-dialog':()=>modal.close(), search, print:()=>window.print(),
  theme(btn) {
    const dark = document.documentElement.dataset.theme !== 'dark';
    document.documentElement.dataset.theme = dark ? 'dark':'light';
    localStorage.setItem('mission-theme',dark ? 'dark':'light');
    btn.innerHTML = icon(dark ? 'sun':'moon');
  },
  async logout() {
    await api('logout',{}); await refresh(); go('dashboard'); toast('Signed out.');
  },
  async lesson(btn) {
    await guest();
    const id = btn.dataset.topic;
    state = await api('lesson',{topic:id,done:!state.completed[id]});
    render(); toast('Lesson status saved.');
  },
  async 'official-test'(btn) {
    await guest();
    const set = await api('start',{mode:'official',exam:btn.dataset.exam});
    go('mock/set-'+set.id);
  },
  async practice(btn) {
    await guest();
    const set = await api('start',{mode:'practice',topic:btn.dataset.topic});
    go('practice/set-'+set.id);
  },
  speak(btn) {
    const lesson = lessonById(btn.dataset.topic);
    if (speechSynthesis.speaking) { speechSynthesis.cancel(); return; }
    speech = new SpeechSynthesisUtterance(lesson.title+'. '+lesson.concept+' '+lesson.example);
    speech.lang = 'en-IN';
    speechSynthesis.speak(speech);
  },
  reveal(btn) { recalled.add(btn.dataset.topic); render(); },
  async 'review-good'(btn) {
    state = await api('review',{topic:btn.dataset.topic,recalled:true});
    recalled.delete(btn.dataset.topic); go(route); toast('Next review scheduled.');
  },
  async 'review-again'(btn) {
    state = await api('review',{topic:btn.dataset.topic,recalled:false});
    recalled.delete(btn.dataset.topic); go(route); toast('Topic scheduled for another pass.');
  },
  async question(btn) { await saveResponse(Number(btn.dataset.next)); },
  async 'clear-answer'() { await saveResponse(runningSet.index,{answer:null}); },
  async 'mark-answer'() { await saveResponse(runningSet.index,{review:!runningSet.review[runningSet.index]}); },
  'submit-set'() {
    showDialog('Submit this session?',`<p>Your current response will be saved with the session. The report will show marks and solutions.</p><div class="row">${button('Submit and view report','confirm-set','')}${button('Keep working','close-dialog')}</div>`);
  },
  async 'confirm-set'() {
    if (finishing) return;
    finishing = true;
    try {
      if (runningSet && !runningSet.submitted) await saveResponse(runningSet.index);
      await submitSet();
      modal.close();
    } finally { finishing = false; }
  },
  focus() {
    if (!focusUntil || focusUntil <= Date.now()) focusUntil = Date.now()+focusDuration*60000;
    tick();
  },
  'focus-reset'() { focusUntil = 0; tick(); },
  async 'focus-log'() {
    if (!focusUntil || focusUntil > Date.now()) throw new Error('Finish the focus session before logging it.');
    await guest();
    state = await api('time',{minutes:focusDuration});
    focusUntil = 0;
    render(); toast('Focus time logged.');
  },
};

const forms = {
  async register(data) {
    await api('register',data); await refresh(); modal.close(); go('settings'); toast('Account created.');
  },
  async login(data) {
    await api('login',data); await refresh(); modal.close(); go('dashboard'); toast('Signed in.');
  },
  async profile(data) {
    await guest(); state = await api('profile',data); render(); toast('Study profile saved.');
  },
  async note(data,form) {
    await guest(); state = await api('note',{...data,topic:form.dataset.topic}); render(); toast('Note saved.');
  },
  async journal(data) {
    await guest(); state = await api('journal',data); render(); toast('Reflection saved.');
  },
  async time(data) {
    await guest(); state = await api('time',data); render(); toast('Study time logged.');
  },
  async start(data,form) {
    await guest();
    const set = await api('start',{...data,mode:form.dataset.mode});
    go(route+'/set-'+set.id);
  },
  async response() { await saveResponse(Math.min(runningSet.index+1,runningSet.questions.length-1)); },
  async chat(data,form) {
    await guest();
    const result = await api('teach',{...data,mode:form.dataset.mode,topic:form.dataset.topic});
    state.chats = result.chats;
    if (form.isConnected) render();
  },
  calc(data,form) { $(form.dataset.output).textContent = calculate(data); },
  matrix(data) {
    const determinant = Number(data.a)*Number(data.d)-Number(data.b)*Number(data.c);
    $('matrix-result').textContent = Number.isFinite(determinant)
      ? `Determinant: ${Number(determinant.toPrecision(12))}. ${determinant === 0 ? 'The matrix is singular.' : 'The matrix is invertible.'}`
      : 'Use smaller values to stay within the supported numerical range.';
  },
};

async function perform(control,action) {
  if (control?.disabled) return;
  if (control) control.disabled = true;
  try { await action(); } catch (error) { toast(error.message); }
  finally { if (control) control.disabled = false; }
}

document.addEventListener('click',event => {
  const target = event.target.closest('[data-action]');
  if (target) {
    const action = actions[target.dataset.action];
    if (action) void perform(target,()=>action(target));
  }
  if (event.target.closest('a[href^="#"]')) {
    if (modal.open) modal.close();
    closeMenu();
  }
});
document.addEventListener('submit',event => {
  const form = event.target;
  const action = forms[form.dataset.form];
  if (!action) return;
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  void perform(event.submitter,()=>action(data,form));
});
document.addEventListener('input',event => {
  if (event.target.name === 'globalSearch') $('search-results').innerHTML = searchResults(event.target.value);
});
document.addEventListener('change',event => {
  const field = event.target;
  const map = { syllabusPaper:'syllabus', classroomTopic:'classroom', notesTopic:'notes', cardTopic:'flashcards' };
  if (map[field.name]) go(map[field.name]+'/'+field.value);
  if (field.name === 'teachingMode') { lessonMode = field.value; render(); document.querySelector('[name=teachingMode]').focus(); }
  if (field.dataset.task) {
    const done = field.checked;
    void perform(field,async () => {
      try {
        await guest(); state = await api('task',{id:field.dataset.task,done}); render();
      } catch (error) { field.checked = !done; throw error; }
    });
  }
});
window.addEventListener('keydown',event => {
  if (event.key === 'Escape') closeMenu();
  if (event.key === '/' && !modal.open && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)) {
    event.preventDefault(); search();
  }
});
window.addEventListener('hashchange',()=>void navigate());
document.documentElement.dataset.theme = localStorage.getItem('mission-theme') || 'light';
try {
  [catalog,state] = await Promise.all([api('catalog'),api('state')]);
  await navigate();
  setInterval(tick,500);
} catch (error) {
  view.innerHTML = `<div class="card"><h1>Workspace unavailable</h1><p>${escape(error.message)}</p><a class="button" href="/">Reload workspace</a></div>`;
}
