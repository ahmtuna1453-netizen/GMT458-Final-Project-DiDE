'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {signupAvailable,canSignIn,validate,limiter} = require('../classroom');

test('classroom signup requires explicit opt-in, no mail and no domain policy', () => {
  const env={DIDE_CLASSROOM_SIGNUP:'true'};
  assert.equal(signupAvailable({},false,[]),false);
  assert.equal(signupAvailable(env,true,[]),false);
  assert.equal(signupAvailable(env,false,['example.org']),false);
  assert.equal(signupAvailable(env,false,[]),true);
});

test('no change to email verification or existing privileges', () => {
  const user={role:'user',classroom_account:true,is_active:true,email:null,email_verified:false};
  assert.equal(canSignIn(user,true),true);
  assert.equal(canSignIn(user,false),false);
  for (const change of [{role:'admin'},{role:'supervisor'},{is_active:false},{email:'pending'},{classroom_account:false}])
    assert.equal(canSignIn({...user,...change},true),false);
  assert.equal(canSignIn({...user,classroom_account:false,email_verified:true},false),true);
});

test('classroom registration accepts only a username, password and language', () => {
  const valid = {username:'field_22',password:'x'.repeat(16)};
  const verify = body => validate(body,()=>true);
  assert.equal(verify(valid),null);
  assert.equal(verify({...valid,username:'admin'}),'classroomUsername');
  assert.equal(verify({...valid,username:'a@b'}),'classroomUsername');
  assert.equal(verify({...valid,email_verified:true}),'classroomFields');
  assert.equal(verify({...valid,password:'ü'.repeat(37)}),'classroomPassword');
});

test('registration limit counts a rolling window and caps overall usage', () => {
  const allow=limiter(1,2,100);
  assert.equal(allow('a',0),true);
  assert.equal(allow('a',1),false);
  assert.equal(allow('b',1),true);
  assert.equal(allow('c',2),false);
  assert.equal(allow('a',100),true);
});
