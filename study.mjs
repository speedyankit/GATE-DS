import { eligible } from './content.mjs';

export const day = (time = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone:'Asia/Kolkata', year:'numeric', month:'2-digit', day:'2-digit' }).format(time);
export const shiftDay = (date, offset) => new Date(Date.parse(date + 'T00:00:00Z') + offset * 86400000).toISOString().slice(0,10);

export function grade(question, answer) {
  if (question.key === 'all') return { status:'awarded', thirds:question.marks*3 };
  const blank = answer == null || answer === '' || (Array.isArray(answer) && !answer.length);
  if (blank) return { status:'skipped', thirds:0 };
  let correct;
  if (question.type === 'NAT') {
    const value = typeof answer === 'string' && /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(answer.trim()) ? Number(answer) : NaN;
    const ranges = Array.isArray(question.key[0]) ? question.key : [question.key];
    correct = ranges.some(([min,max]) => value >= min && value <= max);
  } else {
    const sorted = Array.isArray(answer) ? [...new Set(answer)].sort((a,b) => a-b) : [];
    correct = sorted.length === question.key.length && sorted.every((value,index) => value === [...question.key].sort((a,b) => a-b)[index]);
  }
  return { status:correct ? 'correct' : 'incorrect', thirds:correct ? question.marks*3 : question.type === 'MCQ' ? -question.marks : 0 };
}

export function stats(attempts) {
  const result = {};
  for (const a of attempts) {
    if (a.status !== 'correct' && a.status !== 'incorrect') continue;
    const topic = result[a.topic] ??= { total:0, right:0, recent:[], seconds:0 };
    topic.total++;
    topic.right += Number(a.status === 'correct');
    topic.seconds += a.seconds;
    topic.recent.push(a.status === 'correct');
    if (topic.recent.length > 5) topic.recent.shift();
  }
  return result;
}
export const readiness = stat => stat ? (stat.recent.filter(Boolean).length + 1)/(stat.recent.length + 2) : 0.5;
export function prioritize(pool, state, today, evidence = stats(state.attempts)) {
  const score = lesson => {
    const stat = evidence[lesson.id];
    const due = state.reviews[lesson.id]?.due <= today;
    const weak = (state.profile.weak || '').toLowerCase();
    const strong = (state.profile.strong || '').toLowerCase();
    return 2*(1-readiness(stat)) + (due ? 2 : 0) + (!stat ? 0.15 : 0)
      + (weak && weak.split(',').some(term => term.trim() && lesson.subject.toLowerCase().includes(term.trim())) ? 0.7 : 0)
      - (strong && strong.split(',').some(term => term.trim() && lesson.subject.toLowerCase().includes(term.trim())) ? 0.45 : 0)
      - (state.completed[lesson.id] && !due && !stat ? 0.25 : 0);
  };
  return [...pool].sort((a,b) => score(b)-score(a));
}

export function reschedule(previous, success, today) {
  if (success && previous?.due > today) return previous;
  const intervals = [1,3,7,14,30];
  const step = success ? Math.min((previous?.step ?? -1) + 1, intervals.length - 1) : -1;
  return { step, due:shiftDay(today, step < 0 ? 1 : intervals[step]) };
}

export function plan(state, today) {
  const pool = eligible(state.profile.paper);
  const ordering = prioritize(pool, state, today);
  const budget = state.profile.minutes;
  const buffer = new Date(today+'T00:00:00Z').getUTCDay() === 0;
  const due = ordering.filter(item => state.reviews[item.id]?.due <= today);
  const daysLeft = Math.round((Date.parse(state.profile.examDate)-Date.parse(today))/86400000);
  if (daysLeft < 0) return [];
  const work = buffer ? Math.min(30, budget) : budget;
  const tasks = [];
  let remaining = work;
  const add = (lesson, type, desired, reason) => {
    const minutes = Math.min(remaining,desired);
    if (!lesson || minutes < 5) return;
    tasks.push({ id:`${today}:${type}:${lesson.id}`, topic:lesson.id, title:lesson.title, subject:lesson.subject, type, minutes, reason });
    remaining -= minutes;
  };
  add(due[0], 'review', 10, 'Spaced recall is due');
  const next = ordering.find(item => !due.some(d => d.id === item.id)) ?? ordering[0];
  if (!buffer) {
    if (work >= 60) remaining -= 5;
    if (daysLeft > 2 && !state.completed[next?.id]) add(next, 'lesson', state.profile.level === 'beginner' ? 30 : 20, 'Build foundations before testing');
    add(next, 'practice', 25, 'Adapt questions to your recent answers');
    const other = ordering.find(item => item.id !== next?.id && item.id !== due[0]?.id);
    add(other, daysLeft > 2 && !state.completed[other?.id] ? 'lesson' : 'practice', 25, 'Interleave a second topic');
  } else if (!due.length) add(next, 'practice', 15, 'Light practice on your weekly buffer day');
  return tasks;
}
