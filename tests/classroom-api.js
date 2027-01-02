'use strict';
// Synthetic accounts and a campus point on the isolated local Compose stack only.
const assert = require('node:assert/strict');
const {randomBytes} = require('node:crypto');
const base = 'http://127.0.0.1:3000';
const randomName = () => 'trial_' + randomBytes(5).toString('hex');
const username = randomName();
const password = randomBytes(13).toString('hex') + '!Aa9';
const signup = '/api/auth/classroom';
const request = (path, body, token, method = 'POST') => fetch(base + path, {
  method, headers: {'Content-Type':'application/json', Origin:base,
    ...(token && {Authorization:'Bearer ' + token})}, body: JSON.stringify(body)
});
async function check() {
  const config = await (await fetch(base + '/api/config')).json();
  assert.equal(config.classroomSignup, true);
  assert.equal(config.mailEnabled, false);
  assert.equal((await request('/api/submit_olay', {})).status, 401);
  assert.equal((await request(signup, {username,password,role:'admin'})).status, 400);
  assert.equal((await request(signup, {username,password:'short'})).status, 400);
  const register = await request(signup, {username,password});
  const data = await register.json();
  assert.equal(register.status, 201, data.error);
  assert.equal(data.user.role, 'user');
  assert.equal(data.user.email, null);
  assert.ok(data.token);
  assert.equal((await request(signup, {username:username.toUpperCase(),password})).status, 409);
  const me = await (await request('/api/me', undefined, data.token, 'GET')).json();
  assert.equal(me.me.classroom, true);
  const login = await request('/api/auth/login', {usernameOrEmail:username,password});
  assert.equal(login.status, 200);
  const {token} = await login.json();
  const types = await (await request('/api/event_types',undefined,token,'GET')).json();
  assert.ok(types.length && types.every(t => t.public && t.is_point));
  const point = {event_type:types[0].event_type_id,latitude:39.869,longitude:32.734,
    environmental_severity:'high', description:'TEST • classroom point'};
  assert.equal((await request('/api/submit_olay',{...point,event_type:null},token)).status,400);
  const save = await request('/api/submit_olay',point,token);
  assert.equal(save.status,200);
  const id = (await save.json()).event_id;
  const map = await (await fetch(base+'/api/events_all')).json();
  assert.equal(map.find(item=>item.event_id===id)?.environmental_severity,'high');
  const another = await request(signup,{username:randomName(), password});
  const other = await another.json();
  assert.equal(another.status,201);
  const path = '/api/event/'+id;
  assert.equal((await request(path,{description:'other'},other.token,'PATCH')).status,403);
  assert.equal((await request(path,{},other.token,'DELETE')).status,403);
  assert.equal((await request(path,{environmental_severity:'low'},token,'PATCH')).status,200);
  assert.equal((await request(path,{},token,'DELETE')).status,200);
  console.log('PASS classroom signup, session, login, public point, severity and ownership checks');
}
check().catch(e=>{console.error(e.message, e.stack.split('\n').find(l=>l.includes('at check')));process.exitCode=1;});
