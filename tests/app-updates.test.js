import test from 'node:test';import assert from 'node:assert/strict';
import {createAppUpdates} from '../dist/app-updates.js';import copies from '../dist/support-copy.js';import {LANGUAGES} from '../dist/i18n-core.js';
function setup(infos,{platform='android',accept=true,result={code:0},canPrompt=()=>true}={}){
 let event,queries=0;const calls=[],messages=[];
 const api={getAppUpdateInfo:async()=>{queries++;const next=infos.shift();if(next instanceof Error)throw next;return next;},addListener:async(_,fn)=>{event=fn;return{};},startFlexibleUpdate:async()=>{calls.push('download');return result;},performImmediateUpdate:async()=>{calls.push('immediate');return result;},completeFlexibleUpdate:async()=>calls.push('install'),openAppStore:async()=>calls.push('store')};
 const service=createAppUpdates({api,platform,canPrompt,notify:key=>messages.push(key),confirm:async key=>{calls.push(key);return accept;}});
 return{service,calls,messages,event:()=>event,get queries(){return queries;}};
}
const available={updateAvailability:2,availableVersionCode:'17',flexibleUpdateAllowed:true};
const settle=()=>new Promise(resolve=>setImmediate(resolve));
test('consent starts download; installation is offered only after DOWNLOADED',async()=>{
 const s=setup([available,{...available,installStatus:2}]);await s.service.check();assert.deepEqual(s.calls,['download']);assert.deepEqual(s.messages,['downloading']);
 s.event()({installStatus:11});await settle();assert.deepEqual(s.calls,['download','ready','install']);
});
test('downloaded and interrupted immediate updates recover on resume',async()=>{
 let s=setup([{updateAvailability:2,installStatus:11}]);await s.service.check({automatic:true});assert.deepEqual(s.calls,['ready','install']);
 s=setup([{updateAvailability:3,immediateUpdateAllowed:true}]);await s.service.check({automatic:true});assert.deepEqual(s.calls,['immediate']);
});
test('fallback uses immediate flow and cancelled consent is not an error',async()=>{
 let s=setup([{...available,flexibleUpdateAllowed:false,immediateUpdateAllowed:true}]);await s.service.check();assert.deepEqual(s.calls,['immediate']);
 s=setup([available],{result:{code:1}});await s.service.check();assert.deepEqual(s.messages,[]);assert.ok(!s.calls.includes('install'));
});
test('automatic checks are silent offline; manual errors offer the store and never report latest',async()=>{
 let s=setup([Error('offline')]);await s.service.check({automatic:true});assert.deepEqual(s.calls,[]);assert.deepEqual(s.messages,[]);
 s=setup([Error('offline')]);await s.service.check();assert.deepEqual(s.calls,['unavailable','store']);assert.ok(!s.messages.includes('latest'));
 s=setup([{updateAvailability:0}]);await s.service.check();assert.deepEqual(s.calls,['unavailable','store']);
});
test('each resume queries availability while the same consent version is offered once per session',async()=>{
 const s=setup([available,{installStatus:2},available,{updateAvailability:1}]);await s.service.check({automatic:true});await s.service.check({automatic:true});await s.service.check({automatic:true});assert.equal(s.queries,4);assert.deepEqual(s.calls,['download']);
});
test('declining restart keeps the downloaded update recoverable',async()=>{
 const s=setup([{installStatus:11}],{accept:false});await s.service.check();await s.service.check();assert.deepEqual(s.calls,['ready','ready']);assert.equal(s.queries,1);
});
test('iOS routes available updates to its resolved listing, never an IPA or Play flow',async()=>{
 const s=setup([{updateAvailability:2,availableVersionName:'1.1.0'}],{platform:'ios'});await s.service.check();assert.deepEqual(s.calls,['available','store']);
});
test('support copy covers every app language and contains Tourney branding only',()=>{
 for(const [language] of LANGUAGES){for(const key of Object.keys(copies.en)){assert.ok(copies[language][key],language+'.'+key);assert.notEqual(copies[language][key],key);assert.ok(!copies[language][key].includes('Pocketly'));}}
});

test('automatic consent waits while another dialog is open and remains available on resume',async()=>{
 let allowed=false;const s=setup([available,available],{result:{code:1},canPrompt:()=>allowed});
 await s.service.check({automatic:true});assert.deepEqual(s.calls,[]);
 allowed=true;await s.service.check({automatic:true});assert.deepEqual(s.calls,['download']);assert.equal(s.queries,2);
});
