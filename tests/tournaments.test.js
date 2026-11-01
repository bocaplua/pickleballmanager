import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyTournament,demoTournament,score} from '../dist/engine.js';
import {preset} from '../dist/sport-rules.js';
import {LIBRARY_KEY,LEGACY_KEY,emptyLibrary,validateLibrary,readLibrary,writeLibrary,assertFresh,activeTournament,selectTournament,addTournament,removeTournament,parseImport,mergeImport,tournamentSummary} from '../dist/tournaments.js';

function storage(initial={}){const map=new Map(Object.entries(initial));return {getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value),removeItem:key=>map.delete(key)};}
function tournament(name,sport='pickleball'){return {...emptyTournament(),name,sport,rules:preset(sport)};}

test('single legacy tournament migrates without changing scores or overwriting the legacy key',()=>{
 const legacy=demoTournament();legacy.version=1;delete legacy.rules;delete legacy.sport;legacy.categories.forEach(c=>delete c.rules);
 const original=JSON.stringify(legacy),store=storage({[LEGACY_KEY]:original}),loaded=readLibrary(store);
 assert.equal(loaded.library.tournaments.length,1);assert.equal(loaded.library.activeId,legacy.id);assert.equal(loaded.library.tournaments[0].version,2);
 assert.deepEqual(loaded.library.tournaments[0].categories.map(c=>c.matches),legacy.categories.map(c=>c.matches));
 assert.equal(store.getItem(LIBRARY_KEY),null);writeLibrary(store,loaded.library,loaded);assert.equal(store.getItem(LEGACY_KEY),original);
 assert.equal(readLibrary(store).library.tournaments[0].rules.cap,15);
});
test('adding and switching tournaments preserves independent teams, rules and results',()=>{
 const library=emptyLibrary(),first=demoTournament(),second=tournament('Cầu lông mới','badminton');addTournament(library,first);const before=structuredClone(first);addTournament(library,second);
 assert.equal(activeTournament(library),second);assert.equal(second.categories.length,0);assert.equal(second.rules.targetPoints,21);assert.deepEqual(first,before);
 selectTournament(library,first.id);const c=first.categories[0],m=c.matches.find(m=>m.a&&m.b&&m.status==='pending');score(c,m.id,[[11,9]]);
 selectTournament(library,second.id);assert.equal(second.categories.length,0);assert.equal(first.categories[0].matches.find(x=>x.id===m.id).winner,m.a);
 const store=storage(),snapshot={raw:null,legacyRaw:null};writeLibrary(store,library,snapshot);assert.equal(readLibrary(store).library.tournaments.length,2);assert.equal(readLibrary(store).library.activeId,second.id);
});
test('removing active, inactive and final tournaments keeps the collection valid',()=>{
 const library=emptyLibrary(),a=tournament('A'),b=tournament('B');addTournament(library,a);addTournament(library,b);removeTournament(library,a.id);assert.equal(activeTournament(library),b);
 removeTournament(library,b.id);assert.equal(activeTournament(library),null);assert.deepEqual(library.tournaments,[]);assert.ok(validateLibrary(library));assert.throws(()=>removeTournament(library,a.id));
});
test('single and full-library imports are recognized; duplicate IDs become independent copies by default',()=>{
 const a=demoTournament(),library={...emptyLibrary(),activeId:a.id,tournaments:[a]},before=structuredClone(a);
 const ids=mergeImport(library,parseImport(structuredClone(a)));assert.notEqual(ids[0],a.id);assert.equal(library.tournaments.length,2);assert.deepEqual(a,before);
 library.tournaments[1].categories[0].teams[0].name='Đội đã sửa';assert.deepEqual(a,before);
 const incoming={...emptyLibrary(),activeId:null,tournaments:[tournament('B'),tournament('C','tabletennis')]};mergeImport(library,parseImport(incoming));assert.equal(library.tournaments.length,4);
 assert.deepEqual(validateLibrary(JSON.parse(JSON.stringify(library))),library);
});
test('explicit update replaces only matching IDs and keeps unrelated tournaments',()=>{
 const a=tournament('A'),b=demoTournament(),library={...emptyLibrary(),activeId:a.id,tournaments:[a,b]},before=structuredClone(b),replacement={...structuredClone(a),name:'A khôi phục'};
 mergeImport(library,[replacement],'update');assert.equal(library.tournaments.length,2);assert.equal(library.tournaments[0].name,'A khôi phục');assert.deepEqual(library.tournaments[1],before);
});
test('invalid and oversized imports fail without modifying existing tournaments',()=>{
 const library={...emptyLibrary(),activeId:null,tournaments:Array.from({length:100},(_,i)=>tournament('Giải '+i))},before=structuredClone(library);
 assert.throws(()=>mergeImport(library,[tournament('Thêm')]));assert.deepEqual(library,before);assert.throws(()=>mergeImport(library,[{version:2}]));assert.deepEqual(library,before);
 assert.throws(()=>parseImport({kind:'rally-library',version:1,activeId:null,tournaments:[{version:2}]}));
 assert.throws(()=>addTournament(library,tournament('Mới')));assert.deepEqual(library,before);
});
test('malformed collection IDs and active pointers are rejected',()=>{
 const a=tournament('A');assert.throws(()=>validateLibrary({...emptyLibrary(),activeId:a.id}));assert.throws(()=>validateLibrary({...emptyLibrary(),tournaments:[a,structuredClone(a)]}));
 const bad=storage({[LIBRARY_KEY]:'broken-json',[LEGACY_KEY]:JSON.stringify(a)});assert.throws(()=>readLibrary(bad));assert.equal(bad.getItem(LIBRARY_KEY),'broken-json');
});
test('stale writes from another tab are rejected instead of overwriting changes',()=>{
 const store=storage(),loaded=readLibrary(store),other=readLibrary(store);const snapshot=writeLibrary(store,loaded.library,loaded),saved=store.getItem(LIBRARY_KEY);
 assert.throws(()=>writeLibrary(store,other.library,other),{code:'STORAGE_CONFLICT'});assert.equal(store.getItem(LIBRARY_KEY),saved);assert.doesNotThrow(()=>assertFresh(store,snapshot));
 store.setItem(LIBRARY_KEY,JSON.stringify(emptyLibrary()));assert.throws(()=>assertFresh(store,snapshot),{code:'STORAGE_CONFLICT'});
 const legacy=storage({[LEGACY_KEY]:JSON.stringify(tournament('A'))}),initial=readLibrary(legacy);legacy.setItem(LEGACY_KEY,JSON.stringify(tournament('B')));assert.throws(()=>assertFresh(legacy,initial),{code:'STORAGE_CONFLICT'});
});
test('storage failure keeps the previous backup intact',()=>{
 const base=storage({[LEGACY_KEY]:JSON.stringify(tournament('Original'))}),loaded=readLibrary(base);const failing={getItem:base.getItem,setItem(){throw Error('Quota exceeded');}};
 assert.throws(()=>writeLibrary(failing,loaded.library,loaded));assert.equal(base.getItem(LIBRARY_KEY),null);assert.ok(base.getItem(LEGACY_KEY).includes('Original'));
});
test('overview summaries use only their tournament and ignore bye games',()=>{
 const empty=tournament('Empty');assert.equal(tournamentSummary(empty).status,'draft');
 const sample=demoTournament(),stats=tournamentSummary(sample);assert.equal(stats.teams,12);assert.equal(stats.completed,4);assert.equal(stats.status,'ongoing');
 const second=tournament('Other','tabletennis');assert.equal(tournamentSummary(second).teams,0);
 const c=sample.categories[1];for(const m of c.matches.filter(x=>x.round===1))score(c,m.id,[[11,7]]);assert.equal(tournamentSummary(sample).completed,6);assert.equal(tournamentSummary(second).completed,0);
});
