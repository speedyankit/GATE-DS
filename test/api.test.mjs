import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

test('student data persists across guest upgrade, sign out, and server restart',async t => {
  const temporary = await mkdtemp(join(tmpdir(),'mission-air-'));
  const socket = createServer();
  socket.listen(0,'127.0.0.1');
  await once(socket,'listening');
  const port = socket.address().port;
  await new Promise(resolve => socket.close(resolve));
  const origin = 'http://127.0.0.1:'+port;
  let proc;
  async function shutdown() {
    if (proc && proc.exitCode === null && proc.signalCode === null) {
      const closed = once(proc,'exit');
      proc.kill();
      await closed;
    }
  }
  t.after(async () => {
    await shutdown();
    await rm(temporary,{recursive:true,force:true});
  });
  async function boot() {
    proc = spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:String(port),HOST:'127.0.0.1',
      DB_PATH:join(temporary,'integration.sqlite'),OPENAI_API_KEY:'',OPENAI_MODEL:'',PUBLIC_ORIGIN:'',COOKIE_SECURE:''}});
    const [ready] = await Promise.race([once(proc.stdout,'data'),once(proc,'exit')]);
    assert.match(String(ready),/Mission AIR 1 is running/);
  }
  function client() {
    let cookie = '';
    return async (path,data,options={}) => {
      const response = await fetch(origin+'/api/'+path,{method:data === undefined ? 'GET':'POST',
        headers:{cookie,'Content-Type':'application/json',origin,...options},body:data === undefined ? undefined : JSON.stringify(data)});
      const set = response.headers.get('set-cookie');
      if (set) cookie = set.split(';')[0];
      return { status:response.status, data:await response.json(), set };
    };
  }
  await boot();
  const student = client();
  const other = client();
  assert.equal((await student('note',{topic:'matrix',text:'private'})).status,401);
  assert.equal((await student('guest',{}, {origin:'https://another.invalid'})).status,403);
  assert.match((await student('guest',{})).set,/HttpOnly; SameSite=Lax/);
  assert.equal((await student('state')).data.account,'guest');
  assert.equal((await student('note',{topic:'matrix',text:'private'})).status,200);
  assert.equal((await student('lesson',{topic:'matrix'})).status,200);
  assert.equal((await student('time',{minutes:45})).status,200);
  const start = (await student('start',{topic:'matrix'})).data;
  assert.equal(start.questions.length,3);
  assert.ok(!('key' in start.questions[0]));
  assert.equal((await other('guest',{})).status,201);
  assert.equal((await other('set/'+start.id)).status,404);
  assert.deepEqual((await other('state')).data.notes,{});
  assert.equal((await student('response',{id:start.id,index:0,next:1,answer:'00'})).status,200);
  const done = (await student('submit',{id:start.id})).data;
  assert.ok(done.questions[0].solution);
  assert.deepEqual((await student('submit',{id:start.id})).data.results,done.results);
  const mini = (await student('start',{mode:'mini'})).data;
  assert.equal(mini.questions.length,8);
  assert.equal(mini.deadline-mini.started,18*60000);
  assert.equal((await student('teach',{message:'Please explain determinants.'})).status,503);
  const full = (await student('start',{mode:'official',exam:'CS1'})).data;
  assert.equal(full.questions.length,65);
  assert.equal(full.questions.reduce((sum,q) => sum+q.marks,0),100);
  assert.equal(full.deadline-full.started,180*60000);
  assert.match(full.exam.keyUrl,/CS1_Keys\.pdf$/);
  assert.equal((await student('response',{id:full.id,index:0,next:1,answer:[1]})).status,200);
  const finished = (await student('submit',{id:full.id})).data;
  assert.deepEqual(finished.results[0].status,'correct');
  const database = new DatabaseSync(join(temporary,'integration.sqlite'));
  const workspace = database.prepare("SELECT id,state FROM students WHERE email IS NULL ORDER BY id LIMIT 1").get();
  const saved = JSON.parse(workspace.state);
  saved.sets[mini.id].deadline = Date.now()-1000;
  database.prepare('UPDATE students SET state=? WHERE id=?').run(JSON.stringify(saved),workspace.id);
  database.close();
  const expired = (await student('set/'+mini.id)).data;
  assert.ok(expired.submitted);
  assert.equal(expired.results.length,8);
  const creds = {email:'test@example.invalid',password:'test passphrase 404'};
  assert.equal((await student('register',creds)).status,201);
  assert.equal((await student('logout',{})).status,200);
  assert.equal((await student('state')).data.account,null);
  await shutdown();
  await boot();
  assert.equal((await student('login',creds)).status,200);
  const state = (await student('state')).data;
  assert.equal(state.notes.matrix,'private');
  assert.equal(state.logs[0].minutes,45);
  assert.equal(state.attempts.length,11);
  assert.ok(state.completed.matrix);
});
