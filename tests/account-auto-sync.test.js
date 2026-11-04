import test from 'node:test';import assert from 'node:assert/strict';
import {createAccount} from '../dist/account.js';import {emptyLibrary} from '../dist/tournaments.js';
async function fixture(fail=false){
 let authChanged,writes=0,local=emptyLibrary(),resolve;
 const completed=new Promise(r=>resolve=r),storage={getItem:()=>null,setItem(){}};
 const absent={exists:()=>false};
 const sdk={initializeApp:()=>({}),getAuth:()=>({}),getFirestore:()=>({}),onAuthStateChanged:(_a,fn)=>authChanged=fn,
  doc:()=>({}),onSnapshot:()=>()=>{},getDocFromServer:async()=>{if(fail)throw Error('Offline');return absent;},
  runTransaction:async(_db,fn)=>fn({get:async()=>absent,set:()=>writes++}),serverTimestamp:()=>({})};
 const account=createAccount({storage,loadSDK:async()=>sdk,readLocal:()=>local,applyLocal:async l=>local=l,changed:s=>{if(['synced','error'].includes(s.status))resolve(s);}});
 await account.boot();authChanged({uid:'test-user',email:'tester@example.com'});
 return {account,completed,writes:()=>writes,repeat:()=>authChanged({uid:'test-user'})};
}
test('new or restored authentication automatically merges/syncs once without a manual sync tap',async()=>{
 const old=globalThis.window;globalThis.window={};
 try{const f=await fixture();const state=await f.completed;assert.equal(state.status,'synced');assert.equal(state.user.uid,'test-user');const writes=f.writes();f.repeat();await Promise.resolve();assert.equal(f.writes(),writes);assert.equal(f.account.state.busy,false);}finally{if(old===undefined)delete globalThis.window;else globalThis.window=old;}
});
test('automatic sync failure keeps the login and exposes a retryable sync error',async()=>{
 const old=globalThis.window;globalThis.window={};
 try{const f=await fixture(true),state=await f.completed;assert.equal(state.user.uid,'test-user');assert.equal(state.status,'error');assert.equal(state.error,'Offline');assert.equal(state.busy,false);}finally{if(old===undefined)delete globalThis.window;else globalThis.window=old;}
});
