import {test} from 'node:test';
import assert from 'node:assert/strict';
import {emptyTournament,demoTournament} from '../dist/engine.js';
import {emptyLibrary} from '../dist/tournaments.js';
import {cloudLibrary,cloudPayload,checkedPayload,mergeCloud,syncLibrary} from '../dist/cloud-sync.js';

const tournament=(name='Giải kiểm thử')=>({...emptyTournament(),name});
const library=(...tournaments)=>({...emptyLibrary(),tournaments,activeId:tournaments[0]?.id??null});
const clone=structuredClone;
test('sync excludes disposable demos and device selection; stable payload ignores object key order',()=>{
 const t=tournament(),demo={...tournament('Mẫu'),demo:true},l=library(t,demo);
 assert.equal(cloudLibrary(l).tournaments.length,1);
 assert.equal(cloudPayload(l),cloudPayload({...l,activeId:null}));
 assert.equal(cloudPayload(l),cloudPayload(library(Object.fromEntries(Object.entries(t).reverse()))));
 assert.equal(l.tournaments.length,2);
});
test('first sync preserves unrelated tournaments and identical copies are not duplicated',()=>{
 const a=tournament('A'),b=tournament('B');
 assert.equal(mergeCloud(library(a),library(a)).library.tournaments.length,1);
 const result=mergeCloud(library(a),library(b));
 assert.equal(result.conflicts,0);assert.deepEqual(new Set(result.library.tournaments.map(t=>t.name)),new Set(['A','B']));
});
test('same tournament edited on both devices keeps the cloud version and an independent local copy',()=>{
 const t=tournament(),local={...t,name:'Bản trên máy'},remote={...t,name:'Bản đám mây'};
 const result=mergeCloud(library(local),library(remote),library(t));
 assert.equal(result.conflicts,1);assert.equal(result.library.tournaments.length,2);
 assert.equal(result.library.tournaments.find(x=>x.id===t.id).name,'Bản đám mây');
 const copy=result.library.tournaments.find(x=>x.id!==t.id);assert.match(copy.name,/Bản trên máy/);copy.location='changed';assert.notEqual(local.location,'changed');
});
test('three-way merge combines edits to different tournaments and propagates intentional deletion',()=>{
 const a=tournament('A'),b=tournament('B'),c=tournament('C'),base=library(a,b,c);
 const result=mergeCloud(library({...a,location:'Máy 1'},b),library(a,{...b,location:'Máy 2'},c),base);
 assert.equal(result.conflicts,0);assert.equal(result.library.tournaments.length,2);
 assert.equal(result.library.tournaments.find(t=>t.id===a.id).location,'Máy 1');
 assert.equal(result.library.tournaments.find(t=>t.id===b.id).location,'Máy 2');
});
test('deletion conflicting with an edit preserves the edited tournament',()=>{
 const t=tournament();const result=mergeCloud(emptyLibrary(),library({...t,name:'Đã sửa'}),library(t));
 assert.equal(result.conflicts,1);assert.equal(result.library.tournaments[0].name,'Đã sửa');
});
test('conflict copies exceeding 100 tournaments are rejected without mutating local data',()=>{
 const all=Array.from({length:100},()=>tournament()),local=library(...all),remote=clone(local);remote.tournaments[0].name='Edited';
 assert.throws(()=>mergeCloud(local,remote),/100/);assert.equal(local.tournaments.length,100);
});
test('payload size is measured in UTF-8 bytes before any write',()=>{
 const sample=demoTournament();delete sample.demo;
 const all=Array.from({length:100},()=>({...clone(sample),id:tournament().id}));
 for(const t of all){t.name='Giải cầu lông giao lưu '.repeat(3);for(const c of t.categories)for(const team of c.teams){team.name='Đội giao lưu '.repeat(5);for(const p of team.players)p.name='Vận động viên '.repeat(4);}}
 assert.throws(()=>checkedPayload(library(...all)),/vượt giới hạn đồng bộ/);
});
test('a server revision conflict re-reads and merges the newer cloud snapshot before retry',async()=>{
 const a=tournament('A'),b=tournament('B');let reads=0,writes=0,applied,ack;
 const result=await syncLibrary({readLocal:()=>library(a),base:emptyLibrary(),
  readRemote:async()=>++reads===1?null:{revision:1,payload:cloudPayload(library(b))},
  commitRemote:async(revision,payload)=>{if(++writes===1){const e=Error('raced');e.code='REMOTE_CONFLICT';throw e;}assert.equal(revision,1);assert.equal(JSON.parse(payload).tournaments.length,2);return 2;},
  applyLocal:value=>{applied=value;},acknowledge:meta=>{ack=meta;}});
 assert.equal(reads,2);assert.equal(applied.tournaments.length,2);assert.equal(ack.revision,2);assert.equal(result.pending,false);
});
test('an edit made while syncing survives locally and remains marked pending',async()=>{
 const a=tournament('A');let local=library(a),ack;
 const result=await syncLibrary({readLocal:()=>local,readRemote:async()=>null,
  commitRemote:async()=>{local=library({...a,name:'Mới sửa khi đang đồng bộ'});return 1;},
  applyLocal:value=>{local=value;},acknowledge:meta=>{ack=meta;}});
 assert.equal(local.tournaments[0].name,'Mới sửa khi đang đồng bộ');assert.equal(result.pending,true);
 assert.notEqual(cloudPayload(local),ack.payload);
});
test('network or permission failure does not replace local data or mark it synced',async()=>{
 let applied=false,acked=false;
 await assert.rejects(syncLibrary({readLocal:()=>library(tournament()),readRemote:async()=>null,commitRemote:async()=>{throw Error('permission-denied');},applyLocal:()=>{applied=true;},acknowledge:()=>{acked=true;}}),/permission/);
 assert.equal(applied,false);assert.equal(acked,false);
});
test('a corrupt cloud snapshot is rejected before commit',async()=>{
 let writes=0;await assert.rejects(syncLibrary({readLocal:()=>emptyLibrary(),readRemote:async()=>({revision:1,payload:'{}'}),commitRemote:()=>writes++,applyLocal:()=>{},acknowledge:()=>{}}));assert.equal(writes,0);
});
test('failed local persistence after server acknowledgment never reports success',async()=>{
 let acked=false;await assert.rejects(syncLibrary({readLocal:()=>library(tournament()),readRemote:async()=>null,commitRemote:async()=>1,applyLocal:()=>{throw Error('quota');},acknowledge:()=>{acked=true;}}),/quota/);assert.equal(acked,false);
});
