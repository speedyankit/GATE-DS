import test from 'node:test';
import assert from 'node:assert/strict';
import { papers, lessons, makeQuestion } from '../content.mjs';
import officialExams from '../official-exams.json' with { type:'json' };
import { day, grade, plan, reschedule, prioritize } from '../study.mjs';

test('official catalog contains 30 papers including RA and the XE9 section', () => {
  assert.equal(papers.filter(p => p.kind === 'paper').length,30);
  assert.ok(papers.some(p => p.code === 'RA' && p.kind === 'paper'));
  assert.ok(papers.some(p => p.code === 'XE9' && p.kind === 'section'));
  assert.ok(!papers.some(p => p.code === 'TF' && p.kind === 'paper'));
});
test('grading uses exact integer thirds, exact option sets, and closed NAT ranges', () => {
  const mcq = { type:'MCQ', marks:2, key:[1] };
  assert.deepEqual(grade(mcq,[0]),{status:'incorrect',thirds:-2});
  assert.deepEqual(grade(mcq,[1]),{status:'correct',thirds:6});
  assert.deepEqual(grade(mcq,[]),{status:'skipped',thirds:0});
  const msq = { type:'MSQ', marks:2, key:[3,0] };
  assert.equal(grade(msq,[0,3]).thirds,6);
  assert.equal(grade(msq,[3]).thirds,0);
  assert.equal(grade(msq,[0,2,3]).thirds,0);
  const nat = { type:'NAT', marks:1, key:[-.5,.75] };
  assert.equal(grade(nat,'-.5').thirds,3);
  assert.equal(grade(nat,'0.750').thirds,3);
  assert.equal(grade(nat,'0x0').thirds,0);
  const disjoint = {...nat,key:[[-5,-4],[4,5]]};
  assert.equal(grade(disjoint,'-5').thirds,3);
  assert.equal(grade(disjoint,'4.5').thirds,3);
  assert.equal(grade(disjoint,'0').thirds,0);
  assert.deepEqual(grade({...nat,key:'all'},null),{status:'awarded',thirds:3});
});
test('each archived exam has the official section totals and complete master numbering', () => {
  assert.equal(officialExams.length,12);
  for (const exam of officialExams) {
    assert.deepEqual(exam.questions.map(q => q[0]),Array.from({length:65},(_,i) => i+1));
    assert.equal(exam.questions.reduce((sum,q) => sum+q[4],0),100);
    assert.equal(exam.questions.filter(q => q[2] === 'GA').reduce((sum,q) => sum+q[4],0),15);
  }
});
test('each generated variant has a reachable validated key', () => {
  for (const lesson of lessons) for (let nonce=0; nonce<50; nonce++) for (const level of [1,2]) {
    const q = makeQuestion(lesson,nonce,level);
    if (q.type !== 'NAT') {
      assert.equal(new Set(q.options).size,q.options.length);
      assert.ok(q.key.length && q.key.every(option => q.options[option]));
    }
    assert.equal(grade(q,q.type === 'NAT' ? String(q.key[0]) : q.key).status,'correct');
  }
});
test('reviews widen after a correct recall and reset after a miss', () => {
  const first = reschedule(null,true,'2026-12-04');
  assert.deepEqual(first,{step:0,due:'2026-12-05'});
  assert.deepEqual(reschedule(first,true,'2026-12-05'),{step:1,due:'2026-12-08'});
  assert.deepEqual(reschedule(first,false,'2026-12-05'),{step:-1,due:'2026-12-06'});
  assert.equal(day(Date.parse('2026-12-04T19:00:00Z')),'2026-12-05');
});
test('priority follows recent misses and workload respects the study budget', () => {
  const state = { profile:{paper:'CS',minutes:20,level:'beginner',examDate:'2027-02-06'},
    attempts:[{topic:'paging',status:'incorrect',seconds:30}], reviews:{paging:{due:'2026-12-04'}}, completed:{} };
  assert.equal(prioritize(lessons,state,'2026-12-04')[0].id,'paging');
  assert.equal(plan(state,'2026-12-04')[0].type,'review');
  assert.ok(plan(state,'2026-12-04').reduce((sum,row) => sum+row.minutes,0) <= 20);
  assert.deepEqual(plan(state,'2027-02-07'),[]);
});
