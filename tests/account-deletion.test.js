import test from 'node:test';
import assert from 'node:assert/strict';
import {createAccountDeletion} from '../dist/account-deletion.js';

function setup({age=0,failDelete=false,failAuth=false,existingLock=false}={}){
 const calls=[];
 const user={uid:'owner',getIdTokenResult:async()=>({claims:{auth_time:Date.now()/1000-age}})};
 const auth={currentUser:user};
 const sdk={doc:(db,...parts)=>parts.join('/'),serverTimestamp:()=>'<server-time>',
  runTransaction:async(db,fn)=>{await fn({get:async()=>({exists:()=>existingLock}),set:ref=>calls.push('lock:'+ref)});},
  deleteDoc:async ref=>{calls.push('delete:'+ref);if(failDelete)throw Error('delete denied');},
  deleteUser:async()=>{calls.push('delete-auth');if(failAuth)throw Error('auth offline');auth.currentUser=null;}
 };
 const core=createAccountDeletion({sdk,auth,db:{},clearLocal:async()=>calls.push('clear-local')});
 return {core,user,auth,calls};
}
test('account deletion locks writes, removes cloud/local data, then deletes Auth',async()=>{
 const s=setup();assert.deepEqual(await s.core.erase(s.user),{deleted:true});
 assert.deepEqual(s.calls,['lock:accountDeletions/owner','delete:rallyLibraries/owner','clear-local','delete-auth']);
 assert.equal(s.auth.currentUser,null);
});
test('stale authentication cannot delete any data',async()=>{
 const s=setup({age:3600});await assert.rejects(s.core.erase(s.user),{code:'auth/requires-recent-login'});assert.deepEqual(s.calls,[]);
});
test('cloud deletion failure keeps local data and account intact',async()=>{
 const s=setup({failDelete:true});await assert.rejects(s.core.erase(s.user),/delete denied/);
 assert.deepEqual(s.calls,['lock:accountDeletions/owner','delete:rallyLibraries/owner']);assert.equal(s.auth.currentUser,s.user);
});
test('a locked account can retry an interrupted Auth deletion',async()=>{
 const s=setup({existingLock:true,failAuth:true});await assert.rejects(s.core.erase(s.user),/auth offline/);
 assert.equal(s.auth.currentUser,s.user);assert.deepEqual(s.calls,['delete:rallyLibraries/owner','clear-local','delete-auth']);
});
test('a different signed-in account cannot run deletion for another user',async()=>{
 const s=setup();s.auth.currentUser={uid:'other'};await assert.rejects(s.core.erase(s.user),{code:'auth/user-mismatch'});assert.deepEqual(s.calls,[]);
});
