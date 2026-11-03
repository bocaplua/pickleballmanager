import test from 'node:test';
import assert from 'node:assert/strict';
import {preset,validateRules,isSetScoring,gamesLabel,ruleSummary,typeFor} from '../dist/sport-rules.js';
import {uid,validGame,result,draw,score,standings,emptyTournament,validateData,setTournamentRules,setCategoryRules} from '../dist/engine.js';
import {validateLibrary,parseImport,emptyLibrary,addTournament} from '../dist/tournaments.js';

function category(sport='tennis',n=2,overrides={}){
 const rules={...preset(sport),...overrides};
 return {id:uid(),name:'Đơn nam',rules,type:typeFor(rules.teamSize),bestOf:rules.bestOf,format:'roundrobin',groupSize:4,qualifiers:2,groups:[],matches:[],teams:Array.from({length:n},(_,i)=>({id:uid(),name:`Đội ${i}`,seed:null,players:Array.from({length:rules.teamSize},(_,j)=>({name:`VĐV ${i}-${j}`,level:''}))}))};
}
test('Tennis and Padel default to best of 3 tie-break sets with independent rules',()=>{
 const tennis=preset('tennis'),padel=preset('padel');
 assert.equal(isSetScoring(tennis),true);assert.equal(tennis.teamSize,1);assert.equal(padel.teamSize,2);assert.equal(tennis.deuce,'advantage');assert.equal(padel.deuce,'star');
 assert.equal(tennis.setGames,6);assert.equal(tennis.tieBreakPoints,7);assert.equal(tennis.bestOf,3);
 tennis.ranking.win=8;assert.equal(padel.ranking.win,1);assert.equal(preset('tennis').ranking.win,1);
 assert.equal(gamesLabel(3,tennis),'Thắng 2/3 set');assert.match(ruleSummary(padel),/Star Point/);
});
test('all standard set scores end at 6 games, 7-5 or 7-6, in either direction',()=>{
 for(const sport of ['tennis','padel'])for(let a=0;a<=15;a++)for(let b=0;b<=15;b++){
  const high=Math.max(a,b),low=Math.min(a,b),allowed=high===6&&low<=4||high===7&&[5,6].includes(low);
  assert.equal(validGame(a,b,preset(sport)),allowed,`${sport}: ${a}-${b}`);
 }
 for(const pair of [[6.5,4],[-1,6],[NaN,6],[Infinity,6]])assert.equal(validGame(...pair,preset('tennis')),false);
});
test('short sets finish at 4 games, 5-3 or 5-4 and retain tie-break settings',()=>{
 const rules=validateRules({...preset('tennis'),setGames:4,targetPoints:4,tieBreakPoints:10});
 for(const pair of [[4,0],[4,2],[5,3],[5,4],[4,5]])assert.ok(validGame(...pair,rules));
 for(const pair of [[4,3],[4,4],[6,4],[6,5],[7,6]])assert.equal(validGame(...pair,rules),false);
});
test('match tie-break replaces only the deciding set, to 10 points with a two-point margin',()=>{
 const rules={...preset('tennis'),decidingSet:'match-tiebreak'};
 for(const [a,b] of [[10,0],[10,8],[11,9],[12,10],[22,20]])assert.equal(result([[6,4],[4,6],[a,b]],3,rules),'a');
 for(const pair of [[10,9],[11,8],[9,7],[12,11],[6,4],[7,6]])assert.throws(()=>result([[6,4],[4,6],pair],3,rules));
 assert.throws(()=>result([[10,8],[6,4]],3,rules));
 assert.equal(result([[6,4],[6,4]],3,rules),'a');
 assert.throws(()=>result([[6,4],[6,4],[10,8]],3,rules));
 assert.equal(result([[6,4]],1,rules),'a');assert.throws(()=>result([[10,8]],1,rules));
 assert.equal(result([[6,4],[4,6],[6,4],[4,6],[8,10]],5,rules),'b');
});
test('set matches require enough won sets and reject draws and games after the match ends',()=>{
 const rules=preset('padel');
 assert.equal(result([[6,4],[6,7],[7,5]],3,rules),'a');
 assert.throws(()=>result([[6,4]],3,rules));assert.throws(()=>result([[6,4],[6,4],[4,6]],3,rules));
 assert.throws(()=>result([[6,6]],1,rules));assert.throws(()=>result(Array.from({length:4},()=>[6,4]),7,rules));
});
test('set rules reject ambiguous or invalid configuration before mutation',()=>{
 const rules=preset('tennis');
 for(const patch of [{scoring:'unknown'},{setGames:5},{targetPoints:4},{tieBreakPoints:8},{allowDraw:true},{teamSize:3},{decidingSet:'unknown'},{deuce:'unknown'},{cap:7},{winBy:1},{bestOf:7}])assert.throws(()=>validateRules({...rules,...patch}));
 const c=category(),before=structuredClone(c);assert.throws(()=>setCategoryRules(c,{...rules,teamSize:2}));assert.deepEqual(c,before);
});
test('ranking counts sets and games separately; deciding match tie-break counts as one game',()=>{
 const c=draw(category('tennis',2,{decidingSet:'match-tiebreak'})),m=c.matches[0];
 score(c,m.id,[[6,4],[4,6],[12,10]]);
 const winner=standings(c).find(row=>row.id===m.a),loser=standings(c).find(row=>row.id===m.b);
 assert.deepEqual([winner.sf,winner.sa,winner.setDiff,winner.pf,winner.pa,winner.diff],[2,1,1,11,10,1]);
 assert.deepEqual([loser.sf,loser.sa,loser.pf,loser.pa],[1,2,10,11]);
 const before=structuredClone(c);assert.throws(()=>score(c,m.id,[[6,4],[4,6],[10,9]]));assert.deepEqual(c,before);
});
test('set difference resolves a circular head-to-head tie before game difference',()=>{
 const c=draw(category('tennis',3)),[a,b,d]=c.teams;
 const play=(winner,loser,scores)=>{const m=c.matches.find(m=>[m.a,m.b].includes(winner.id)&&[m.a,m.b].includes(loser.id));score(c,m.id,m.a===winner.id?scores:scores.map(([x,y])=>[y,x]));};
 play(a,b,[[6,0],[6,0]]);play(b,d,[[7,6],[6,7],[7,6]]);play(d,a,[[6,0],[0,6],[6,0]]);
 const rows=standings(c);assert.equal(rows[0].id,a.id);assert.deepEqual(rows.map(r=>r.setDiff),[1,0,-1]);
});
test('Tennis and Padel results round-trip through library backups and preserve old tournaments',()=>{
 const library=emptyLibrary();addTournament(library,emptyTournament());
 for(const sport of ['tennis','padel']){
  const tournament=emptyTournament();setTournamentRules(tournament,sport,preset(sport));const c=draw(category(sport));score(c,c.matches[0].id,[[7,6],[6,4]]);tournament.categories=[c];addTournament(library,tournament);
 }
 const copy=JSON.parse(JSON.stringify(library));assert.deepEqual(validateLibrary(copy),library);assert.equal(parseImport(copy).length,3);assert.equal(copy.tournaments[0].sport,'pickleball');
 const bad=structuredClone(copy.tournaments[1]);bad.categories[0].matches[0].games[0]=[7,4];assert.throws(()=>validateData(bad));
 const unplayed=emptyTournament();setTournamentRules(unplayed,'tennis',preset('tennis'));unplayed.categories=[draw(category())];unplayed.categories[0].matches[0].bestOf=7;assert.throws(()=>validateData(unplayed));
});
