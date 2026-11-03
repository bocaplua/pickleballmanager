import test from 'node:test';
import assert from 'node:assert/strict';
import {preset,SPORTS,validateRules,rulesFor,typeFor} from '../dist/sport-rules.js';
import {uid,draw,score,result,validGame,standings,podium,addMedalMatch,emptyTournament,validateData,setTournamentRules,setCategoryRules,demoTournament} from '../dist/engine.js';

function content(sport,n=4,format='roundrobin',overrides={}){
 const rules={...preset(sport),...overrides};
 return {id:uid(),name:sport,rules,type:typeFor(rules.teamSize),bestOf:rules.bestOf,format,groupSize:3,qualifiers:1,groups:[],matches:[],teams:Array.from({length:n},(_,i)=>({id:uid(),name:'Đội '+(i+1),seed:null,players:Array.from({length:rules.teamSize},(_,j)=>({name:`VĐV ${i}-${j}`,level:''}))}))};
}
function finish(c){for(let i=0;i<1000;i++){const m=c.matches.find(m=>m.status==='pending'&&m.a&&m.b);if(!m)return;const r=rulesFor(c),n=m.bestOf??r.bestOf;score(c,m.id,Array.from({length:Math.floor(n/2)+1},()=>[r.targetPoints,r.targetPoints-r.winBy]));}throw Error('Không thể hoàn tất giải');}

test('presets are independent copies with validated rules for all supported sports',()=>{
 assert.deepEqual(new Set(Object.keys(SPORTS)),new Set(['pickleball','badminton','tabletennis','tennis','padel']));
 for(const id of Object.keys(SPORTS))assert.ok(validateRules(preset(id)));
 const a=preset(),b=preset('badminton');a.ranking.win=99;assert.equal(preset().ranking.win,1);assert.equal(b.ranking.win,1);
 assert.throws(()=>preset('typti'));assert.throws(()=>preset('constructor'));
});
test('badminton handles 21 point deuce, sudden death cap and rejects scores beyond the ending point',()=>{
 const r=preset('badminton');
 for(const g of [[21,0],[21,19],[22,20],[29,27],[30,28],[30,29]])assert.ok(validGame(...g,r),g.join('-'));
 for(const g of [[11,9],[21,20],[22,19],[30,27],[31,29],[30,30]])assert.equal(validGame(...g,r),false,g.join('-'));
 assert.equal(result([[21,19],[19,21],[30,29]],3,r),'a');
});
test('table tennis has no cap and allows extended deuce with best of 5 and 7',()=>{
 const r=preset('tabletennis');for(const g of [[11,9],[12,10],[16,14],[42,40]])assert.ok(validGame(...g,r));
 for(const g of [[11,10],[12,9],[16,13]])assert.equal(validGame(...g,r),false);
 assert.equal(result([[11,7],[12,10],[18,16]],5,r),'a');
 assert.equal(result([[9,11],[11,9],[9,11],[11,9],[9,11],[11,9],[20,18]],7,r),'a');
 assert.throws(()=>result([[11,7],[11,7]],5,r));assert.throws(()=>result([[11,7],[11,7],[11,7],[11,7]],5,r));
});
test('custom target, margin, cap, and one-point cap are respected',()=>{
 const r={...preset(),targetPoints:15,winBy:2,cap:21};assert.ok(validGame(21,20,r));assert.ok(validGame(16,14,r));assert.equal(validGame(15,14,r),false);assert.equal(validGame(21,18,r),false);
 const noDeuce={...r,cap:15};assert.ok(validGame(15,14,noDeuce));
 const onePoint={...r,winBy:1,cap:null};assert.ok(validGame(15,14,onePoint));assert.equal(validGame(16,15,onePoint),false);assert.equal(validGame(21,20,{...onePoint,cap:21}),false);
 assert.equal(validGame(Number.MAX_SAFE_INTEGER+1,0,{...r,cap:null}),false);
});
test('draws are recorded without a winner, add ranking points and survive JSON export',()=>{
 const c=draw(content('pickleball',2,'roundrobin',{allowDraw:true,ranking:{win:3,draw:1,loss:0}}));
 score(c,c.matches[0].id,[[11,11]]);assert.equal(c.matches[0].draw,true);assert.equal(c.matches[0].winner,null);assert.equal(c.matches[0].loser,null);
 for(const row of standings(c)){assert.equal(row.draws,1);assert.equal(row.losses,0);assert.equal(row.points,1);assert.equal(row.wins,0);}
 const d={...emptyTournament(),categories:[c]};assert.ok(validateData(JSON.parse(JSON.stringify(d))));
 score(c,c.matches[0].id,[[11,9]]);assert.equal(c.matches[0].draw,undefined);assert.deepEqual(standings(c).map(t=>t.points),[3,0]);
});
test('draws are disabled in presets and always rejected in medal/knockout matches',()=>{
 assert.throws(()=>result([[11,11]],1));
 const c=draw(content('pickleball',4,'roundrobin',{allowDraw:true}));finish(c);addMedalMatch(c,'knockout');addMedalMatch(c,'bronze');
 for(const m of c.matches.filter(m=>m.stage!=='league')){const before=structuredClone(c);assert.throws(()=>score(c,m.id,[[11,11]]));assert.deepEqual(c,before);}
 const k=draw(content('pickleball',2,'knockout',{allowDraw:true}));assert.throws(()=>score(k,k.matches[0].id,[[11,11]]));
});
test('draws in multigame matches require all games and a tied game is only valid at the target',()=>{
 const r={...preset(),allowDraw:true};assert.equal(result([[11,8],[8,11],[11,11]],3,r),'draw');
 assert.throws(()=>result([[11,8],[8,11]],3,r));assert.throws(()=>result([[10,10]],1,r));
 assert.equal(result([[11,8],[11,11],[11,11]],3,r),'a');
});
test('ranking uses configured match points before number of wins',()=>{
 const c=draw(content('pickleball',4,'roundrobin',{allowDraw:true,ranking:{win:3,draw:2,loss:0}}));const [a,b,d,e]=c.teams;
 for(const m of c.matches){const pair=[m.a,m.b];let winner=null;if(pair.includes(a.id))winner=pair.includes(b.id)?a.id:pair.find(id=>id!==a.id);
  if(winner)score(c,m.id,m.a===winner?[[11,9]]:[[9,11]]);else score(c,m.id,[[11,11]]);}
 const rows=standings(c);const ar=rows.find(r=>r.id===a.id),br=rows.find(r=>r.id===b.id);assert.equal(ar.wins,1);assert.equal(br.wins,0);assert.equal(ar.points,3);assert.equal(br.points,4);assert.ok(rows.indexOf(br)<rows.indexOf(ar));
});
test('every sport finishes round robin, knockouts and grouped qualification',()=>{
 for(const sport of Object.keys(SPORTS))for(const format of ['roundrobin','knockout','groups']){const c=draw(content(sport,6,format));finish(c);assert.ok(podium(c));if(format==='roundrobin'){addMedalMatch(c,'knockout');addMedalMatch(c,'bronze');finish(c);assert.equal(podium(c).length,4);}}
});
test('rules are snapshot per category; edits validate before mutation and lock after results',()=>{
 const d=emptyTournament(),c=content('pickleball');d.categories=[c];setTournamentRules(d,'badminton',preset('badminton'));assert.equal(c.rules.targetPoints,11);assert.equal(d.rules.targetPoints,21);
 const next={...c.rules,teamSize:1};assert.throws(()=>setCategoryRules(c,next));assert.equal(c.rules.teamSize,2);
 const saved=structuredClone(c);assert.throws(()=>setCategoryRules(c,{...c.rules,cap:4}));assert.deepEqual(c,saved);
 draw(c);score(c,c.matches[0].id,[[11,9]]);assert.throws(()=>setCategoryRules(c,preset()));assert.throws(()=>setTournamentRules(d,'pickleball',preset()));
});
test('team sizes and default games are configurable and checked on import',()=>{
 const c=content('badminton',4,'roundrobin',{teamSize:3,bestOf:1});const d={...emptyTournament(),sport:'badminton',rules:preset('badminton'),categories:[c]};assert.ok(validateData(JSON.parse(JSON.stringify(d))));
 const bad=structuredClone(d);bad.categories[0].teams[0].players.pop();assert.throws(()=>validateData(bad));
 const empty=content('pickleball');empty.teams=[];setCategoryRules(empty,{...preset(),teamSize:4,bestOf:7});assert.equal(empty.type,'team');assert.equal(empty.bestOf,7);
});
test('legacy backups retain pickleball scores, seeds, medals and best of three',()=>{
 const d=demoTournament();for(const c of d.categories)finish(c);d.version=1;delete d.rules;delete d.sport;for(const c of d.categories)delete c.rules;
 const games=d.categories.map(c=>structuredClone(c.matches));const migrated=validateData(JSON.parse(JSON.stringify(d)));assert.equal(migrated.version,2);assert.equal(migrated.sport,'pickleball');assert.equal(migrated.rules.cap,15);
 migrated.categories.forEach((c,i)=>{assert.deepEqual(c.matches,games[i]);assert.equal(c.rules.teamSize,c.type==='single'?1:2);});assert.ok(validateData(JSON.parse(JSON.stringify(migrated))));
});
test('invalid rule snapshots and invalid configured scores are rejected on import',()=>{
 for(const patch of [{targetPoints:0},{winBy:0},{cap:5},{bestOf:2},{teamSize:0},{teamSize:21},{allowDraw:'yes'},{ranking:{win:0,draw:0,loss:1}}])assert.throws(()=>validateRules({...preset(),...patch}));
 const c=draw(content('badminton',2));finish(c);const d={...emptyTournament(),sport:'badminton',rules:preset('badminton'),categories:[c]};assert.ok(validateData(JSON.parse(JSON.stringify(d))));
 const wrong=structuredClone(d);wrong.categories[0].rules.targetPoints=22;assert.throws(()=>validateData(wrong));const unknown=structuredClone(d);unknown.sport='typti';assert.throws(()=>validateData(unknown));
});
