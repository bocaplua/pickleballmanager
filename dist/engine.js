import {t as tr,html} from './i18n.js';
import {preset,SPORTS,BEST_OF,rulesFor,validateRules,typeFor,ruleSummary,isSetScoring,bestOfOptions,isMatchTieBreak} from './sport-rules.js';
export const uid=()=>globalThis.crypto.randomUUID();
export const formats={get roundrobin(){return tr('Vòng tròn')},get knockout(){return tr('Loại trực tiếp')},get groups(){return tr('Vòng bảng + loại trực tiếp')}};
export function validGame(a,b,rules=preset(),matchTieBreak=false){
 if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<0||b<0)return false;
 if(isSetScoring(rules)){
  const high=Math.max(a,b),low=Math.min(a,b);
  if(matchTieBreak)return high===10?low<=8:high>10&&high-low===2;
  return high===rules.setGames&&low<=rules.setGames-2 || high===rules.setGames+1&&[rules.setGames-1,rules.setGames].includes(low);
 }
 if(a===b)return rules.allowDraw&&a===rules.targetPoints;
 const high=Math.max(a,b),low=Math.min(a,b),gap=high-low;
 if(high<rules.targetPoints||(rules.cap!==null&&high>rules.cap)||(rules.winBy===1&&high>rules.targetPoints))return false;
 if(rules.cap!==null&&high===rules.cap)return gap>=1&&(high===rules.targetPoints||low>=high-rules.winBy);
 return high===rules.targetPoints?gap>=rules.winBy:gap===rules.winBy;
}
export function result(games,bestOf=1,rules=preset()){
 if(!bestOfOptions(rules).includes(bestOf)||!Array.isArray(games)||!games.length||games.length>bestOf)throw Error(tr('Vui lòng nhập đủ tỷ số của trận.'));
 let a=0,b=0;const need=Math.floor(bestOf/2)+1;
 for(const [index,g] of games.entries()){
  if(a===need||b===need)throw Error(html`Trận đã kết thúc; không nhập thêm ${isSetScoring(rules)?'set':tr('ván')}.`);
  if(!Array.isArray(g)||g.length!==2||!validGame(g[0],g[1],rules,isMatchTieBreak(rules,index,bestOf)))throw Error(html`Tỷ số chưa hợp lệ. ${ruleSummary(rules)}.${rules.allowDraw?tr(' Ván hòa ở đúng mốc điểm thắng.'):''}`);
  if(g[0]>g[1])a++;else if(g[1]>g[0])b++;
 }
 if(a===need||b===need)return a>b?'a':'b';
 if(rules.allowDraw&&games.length===bestOf)return a===b?'draw':a>b?'a':'b';
 throw Error(html`Trận cần một đội thắng đủ ${need} ${isSetScoring(rules)?'set':tr('ván')}.`);
}
function shuffled(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const match=(a,b,stage,round,group=null)=>({id:uid(),a,b,stage,round,group,games:[],winner:null,loser:null,status:'pending'});
function rr(ids,group=null){let arr=[...ids];if(arr.length%2)arr.push(null);const matches=[];for(let r=1;r<arr.length;r++){for(let i=0;i<arr.length/2;i++){const a=arr[i],b=arr[arr.length-1-i];if(a&&b)matches.push(match(a,b,'league',r,group));}arr=[arr[0],arr.at(-1),...arr.slice(1,-1)];}return matches;}
export function bracket(ids){let size=2;while(size<ids.length)size*=2;let order=[1,2];while(order.length<size)order=order.flatMap(x=>[x,order.length*2+1-x]);let first=order.map(n=>ids[n-1]||null),matches=[],prev=[];
 for(let r=1;size>=2;r++,size/=2){let current=[];for(let i=0;i<size;i+=2){let m=match(r===1?first[i]:null,r===1?first[i+1]:null,'knockout',r);if(r>1){m.sourceA={id:prev[i].id,type:'winner'};m.sourceB={id:prev[i+1].id,type:'winner'};}current.push(m);matches.push(m);}prev=current;}
 const semis=matches.filter(m=>m.round===Math.max(...matches.map(m=>m.round))-1);if(semis.length===2){let bronze=match(null,null,'bronze',Math.max(...matches.map(m=>m.round)));bronze.sourceA={id:semis[0].id,type:'loser'};bronze.sourceB={id:semis[1].id,type:'loser'};matches.push(bronze);}return matches;
}
export function propagate(c){for(const m of c.matches.filter(m=>m.stage!=='league')){let ready=true;for(const side of ['A','B']){const source=m['source'+side];if(source){const p=c.matches.find(p=>p.id===source.id);if(!p||!['done','bye'].includes(p.status)){ready=false;m[side.toLowerCase()]=null;}else m[side.toLowerCase()]=p[source.type];}}if(m.games.length)continue;if(ready&&(!m.a||!m.b)){m.status='bye';m.winner=m.a||m.b;m.loser=null;}else {m.status='pending';m.winner=null;m.loser=null;}}}
export function draw(c){if(c.matches.some(m=>m.games.length))throw Error(tr('Đã có tỷ số. Không thể bốc thăm lại.'));if(c.teams.length<2)throw Error(tr('Cần ít nhất 2 đội để bốc thăm.'));if(c.format==='groups'){const count=Math.ceil(c.teams.length/c.groupSize);if(count<2)throw Error(tr('Cần ít nhất 2 bảng. Giảm số đội mỗi bảng hoặc thêm đội.'));if(Math.floor(c.teams.length/count)<c.qualifiers)throw Error(tr('Mỗi bảng phải có đủ đội so với số suất đi tiếp.'));}const sorted=[...c.teams.filter(t=>t.seed).sort((a,b)=>a.seed-b.seed),...shuffled(c.teams.filter(t=>!t.seed))].map(t=>t.id);c.groups=[];c.matches=[];c.qualified=false;
 if(c.format==='roundrobin')c.matches=rr(sorted);
 if(c.format==='knockout')c.matches=bracket(sorted);
 if(c.format==='groups'){const count=Math.ceil(sorted.length/c.groupSize);if(count<2)throw Error(tr('Cần ít nhất 2 bảng. Giảm số đội mỗi bảng hoặc thêm đội.'));if(Math.floor(sorted.length/count)<c.qualifiers)throw Error(tr('Mỗi bảng phải có đủ đội so với số suất đi tiếp.'));c.groups=Array.from({length:count},(_,i)=>({id:uid(),name:String.fromCharCode(65+i),teams:[]}));sorted.forEach((id,i)=>{let n=Math.floor(i/count)%2?count-1-i%count:i%count;c.groups[n].teams.push(id);});c.matches=c.groups.flatMap(g=>rr(g.teams,g.id));}propagate(c);return c;
}
// Swap slots rather than moving into a full group: group sizes and qualifier counts stay valid.
export function swapGroupTeams(c,first,second){
 if(c.matches.some(m=>m.games.length)||c.qualified)throw Error(tr('Bốc thăm đã được khóa vì đã có kết quả thi đấu.'));
 const a=c.groups.find(g=>g.teams.includes(first)),b=c.groups.find(g=>g.teams.includes(second));
 if(c.format!=='groups'||!a||!b||!c.teams.some(t=>t.id===first)||!c.teams.some(t=>t.id===second))throw Error(tr('Bảng đấu không hợp lệ.'));
 if(first===second)return c;
 const ai=a.teams.indexOf(first),bi=b.teams.indexOf(second);
 const next=c.groups.map(g=>({...g,teams:[...g.teams]}));
 next.find(g=>g.id===a.id).teams[ai]=second;next.find(g=>g.id===b.id).teams[bi]=first;
 const affected=new Set([a.id,b.id]);
 const matches=next.flatMap(g=>affected.has(g.id)?rr(g.teams,g.id):c.matches.filter(m=>m.stage==='league'&&m.group===g.id));
 c.groups=next;c.matches=matches;c.qualified=false;return c;
}
export function standings(c,group=null){
 const ids=group?group.teams:c.teams.map(t=>t.id),ms=c.matches.filter(m=>m.stage==='league'&&m.status==='done'&&(!group||m.group===group.id)),points=rulesFor(c).ranking;
 const rows=ids.map(id=>{const played=ms.filter(m=>m.a===id||m.b===id);let pf=0,pa=0,sf=0,sa=0;played.forEach(m=>m.games.forEach((g,index)=>{const a=g[m.a===id?0:1],b=g[m.a===id?1:0];if(a>b)sf++;else if(b>a)sa++;if(isMatchTieBreak(rulesFor(c),index,m.bestOf??rulesFor(c).bestOf)){pf+=a>b?1:0;pa+=b>a?1:0;}else{pf+=a;pa+=b;}}));const wins=played.filter(m=>m.winner===id).length,draws=played.filter(m=>m.draw===true).length,losses=played.length-wins-draws;return {...c.teams.find(t=>t.id===id),played:played.length,wins,draws,losses,points:wins*points.win+draws*points.draw+losses*points.loss,pf,pa,diff:pf-pa,sf,sa,setDiff:sf-sa};});
 return [...new Set(rows.map(r=>r.points))].sort((a,b)=>b-a).flatMap(p=>{const tied=rows.filter(r=>r.points===p),ids=new Set(tied.map(r=>r.id));const head=id=>ms.filter(m=>ids.has(m.a)&&ids.has(m.b)&&(m.a===id||m.b===id)).reduce((sum,m)=>sum+(m.winner===id?points.win:m.draw?points.draw:points.loss),0);return tied.sort((a,b)=>head(b.id)-head(a.id)||(isSetScoring(rulesFor(c))?b.setDiff-a.setDiff:0)||b.diff-a.diff||b.pf-a.pf||a.name.localeCompare(b.name,'vi'));});
}
export function qualify(c){if(c.format!=='groups'||c.qualified)return;const league=c.matches.filter(m=>m.stage==='league');if(!league.length||league.some(m=>m.status!=='done'))return;const ranks=c.groups.map(g=>standings(c,g));const ids=[];for(let r=0;r<c.qualifiers;r++)ranks.forEach((rows,i)=>ids.push(rows[r].id));/* Put qualifiers from a group in separate halves. */
 const seeded=ids.length===4&&ranks.length===2?[ranks[0][0].id,ranks[1][0].id,ranks[0][1].id,ranks[1][1].id]:ids;c.matches.push(...bracket(seeded));c.qualified=true;propagate(c);}
export function leagueFinished(c){const league=c.matches.filter(m=>m.stage==='league');return league.length>0&&league.every(m=>m.status==='done');}
export function addMedalMatch(c,stage){
 if(c.format!=='roundrobin'||!leagueFinished(c))throw Error(tr('Hoàn thành tất cả trận vòng tròn trước khi thêm trận tranh huy chương.'));
 if(!['knockout','bronze'].includes(stage))throw Error(tr('Loại trận tranh huy chương không hợp lệ.'));
 if(c.matches.some(m=>m.stage===stage))throw Error(tr('Trận này đã có trong lịch thi đấu.'));
 const ranks=standings(c),offset=stage==='knockout'?0:2;
 if(ranks.length<offset+2)throw Error(stage==='bronze'?tr('Cần ít nhất 4 đội để thêm trận tranh hạng 3–4.'):tr('Cần ít nhất 2 đội để thêm chung kết.'));
 c.matches.push(match(ranks[offset].id,ranks[offset+1].id,stage,1));return c;
}
function refreshMedals(c){const ranks=standings(c);for(const m of c.matches.filter(m=>m.stage!=='league')){const offset=m.stage==='bronze'?2:0;m.a=ranks[offset].id;m.b=ranks[offset+1].id;}}
export function score(c,id,games,bestOf){
 const m=c.matches.find(m=>m.id===id);if(!m||!m.a||!m.b||m.status==='bye')throw Error(tr('Trận chưa có đủ hai đội.'));
 const rules=rulesFor(c);bestOf=bestOf??m.bestOf??rules.bestOf;if(!bestOfOptions(rules).includes(bestOf))throw Error(isSetScoring(rules)?tr('Số set tối đa phải là 1, 3 hoặc 5.'):tr('Số ván tối đa phải là số lẻ từ 1 đến 9.'));
 const side=result(games,bestOf,{...rules,allowDraw:rules.allowDraw&&m.stage==='league'});
 if(m.stage==='league'&&['groups','roundrobin'].includes(c.format)&&c.matches.some(x=>x.stage!=='league'&&x.games.length))throw Error(tr('Trận sau vòng tròn/vòng bảng đã có tỷ số. Không thể sửa kết quả vòng trước.'));
 const affected=new Set([m.id]);for(const x of c.matches){if(affected.has(x.sourceA?.id)||affected.has(x.sourceB?.id)){if(x.games.length)throw Error(tr('Vòng sau đã có kết quả. Không thể sửa trận này.'));affected.add(x.id);}}
 if(c.format==='groups'&&m.stage==='league'&&c.qualified){c.matches=c.matches.filter(x=>x.stage==='league');c.qualified=false;}
 m.bestOf=bestOf;m.games=games.map(g=>[...g]);m.winner=side==='draw'?null:m[side];m.loser=side==='draw'?null:m[side==='a'?'b':'a'];if(side==='draw')m.draw=true;else delete m.draw;m.status='done';
 if(c.format==='roundrobin'&&m.stage==='league'&&c.matches.some(x=>x.stage!=='league'))refreshMedals(c);
 propagate(c);qualify(c);return c;
}
export function podium(c){
 const final=c.matches.filter(m=>m.stage==='knockout').at(-1),bronze=c.matches.find(m=>m.stage==='bronze');
 if(c.format==='roundrobin'){
  if(!leagueFinished(c)||(final&&final.status!=='done')||(bronze&&bronze.status!=='done'))return null;
  const ranks=standings(c);const ids=[final?final.winner:ranks[0]?.id,final?final.loser:ranks[1]?.id,bronze?bronze.winner:ranks[2]?.id,...(bronze?[bronze.loser]:[])];
  return ids.filter(Boolean).map(id=>c.teams.find(t=>t.id===id));
 }
 if(final){if(final.status!=='done'||(bronze&&!['done','bye'].includes(bronze.status)))return null;return [final.winner,final.loser,bronze?.winner].filter(Boolean).map(id=>c.teams.find(t=>t.id===id));}return null;
}
export function emptyTournament(){return {version:2,sport:'pickleball',rules:preset(),id:uid(),name:'Giải thể thao của tôi',date:new Date().toLocaleDateString('en-CA'),location:'',demo:false,categories:[]};}
export function validateData(d){
 if(!d||![1,2].includes(d.version)||typeof d.name!=='string'||!Array.isArray(d.categories)||d.categories.length>100)throw Error(tr('File không đúng định dạng sao lưu Rally.'));
 const legacy=d.version===1;
 if(legacy){d.sport='pickleball';d.rules=preset();}
 if(!Object.hasOwn(SPORTS,d.sport))throw Error(tr('Môn thể thao trong bản sao lưu không hợp lệ.'));
 validateRules(d.rules);
 const seen=new Set();const add=id=>{if(typeof id!=='string'||!id||seen.has(id))throw Error(tr('ID bị trùng hoặc không hợp lệ.'));seen.add(id);};add(d.id);
 for(const c of d.categories){
  if(c.format==='roundrobin_medals')c.format='roundrobin';
  if(legacy||!c.rules){c.rules={...structuredClone(d.rules),bestOf:c.bestOf??d.rules.bestOf,teamSize:c.type==='single'?1:c.type==='double'?2:d.rules.teamSize};}
  validateRules(c.rules);add(c.id);
  if(!Object.hasOwn(formats,c.format)||!BEST_OF.includes(c.bestOf)||!['single','double','team'].includes(c.type)||c.type!==typeFor(c.rules.teamSize)||c.bestOf!==c.rules.bestOf||typeof c.name!=='string'||!Array.isArray(c.teams)||!Array.isArray(c.matches)||!Array.isArray(c.groups)||c.teams.length>512||c.matches.length>200000)throw Error(tr('Nội dung thi đấu không hợp lệ.'));
  if(c.format==='groups'&&(!Number.isInteger(c.groupSize)||c.groupSize<2||![1,2].includes(c.qualifiers)))throw Error(tr('Cấu hình vòng bảng không hợp lệ.'));
  const ids=new Set();for(const t of c.teams){add(t.id);ids.add(t.id);if(typeof t.name!=='string'||!Array.isArray(t.players)||t.players.length!==c.rules.teamSize||t.players.some(p=>typeof p.name!=='string'||typeof p.level!=='string')||!(t.seed===null||Number.isInteger(t.seed)&&t.seed>0))throw Error(tr('Đội hoặc vận động viên không hợp lệ.'));}
  const mids=new Set(c.matches.map(m=>m.id));for(const g of c.groups){add(g.id);if(typeof g.name!=='string'||!Array.isArray(g.teams)||g.teams.some(id=>!ids.has(id)))throw Error(tr('Bảng đấu không hợp lệ.'));}
  for(const m of c.matches){
   add(m.id);if(m.bestOf!==undefined&&!bestOfOptions(c.rules).includes(m.bestOf))throw Error(tr('Số ván của trận không hợp lệ.'));
   if(!['league','knockout','bronze'].includes(m.stage)||!['pending','done','bye'].includes(m.status)||!Number.isInteger(m.round)||m.round<1||!Array.isArray(m.games)||[m.a,m.b,m.winner,m.loser].some(id=>id!==null&&!ids.has(id))||m.a&&m.a===m.b||m.draw!==undefined&&typeof m.draw!=='boolean')throw Error(tr('Trận đấu không hợp lệ.'));
   for(const source of [m.sourceA,m.sourceB])if(source&&(!mids.has(source.id)||!['winner','loser'].includes(source.type)))throw Error(tr('Nhánh đấu không hợp lệ.'));
   if(m.status==='done'){
    const side=result(m.games,m.bestOf??c.rules.bestOf,{...c.rules,allowDraw:c.rules.allowDraw&&m.stage==='league'});
    if(!m.a||!m.b||(side==='draw'?m.draw!==true||m.winner!==null||m.loser!==null:m.draw===true||m.winner!==m[side]||m.loser!==m[side==='a'?'b':'a']))throw Error(tr('Kết quả trận không nhất quán.'));
   }else if(m.games.length||m.draw===true)throw Error(tr('Tỷ số và trạng thái không nhất quán.'));
  }
 }
 d.version=2;return d;
}
export function setTournamentRules(d,sport,rules){
 if(!Object.hasOwn(SPORTS,sport))throw Error(tr('Môn thể thao không hợp lệ.'));validateRules(rules);
 if(d.categories.some(c=>c.matches.some(m=>m.games.length)))throw Error(tr('Đã có tỷ số: không thể đổi luật mặc định của giải.'));
 d.sport=sport;d.rules=structuredClone(rules);return d;
}
export function setCategoryRules(c,rules){
 validateRules(rules);
 if(c.matches.some(m=>m.games.length))throw Error(tr('Đã có tỷ số: luật của nội dung này đã được khóa.'));
 if(c.teams.length&&rules.teamSize!==rulesFor(c).teamSize)throw Error(tr('Đã có đội: không thể đổi số VĐV mỗi đội.'));
 c.rules=structuredClone(rules);c.bestOf=rules.bestOf;c.type=typeFor(rules.teamSize);c.matches=[];c.groups=[];c.qualified=false;return c;
}
export function demoTournament(){const d=emptyTournament();d.name='Rally Open 2026';d.location='CLB Pickleball Thảo Điền';d.date='2026-10-31';d.demo=true;const names=[['Đội Sao Mai','Minh Anh','Quang Huy'],['Saigon Aces','Tuấn Kiệt','Đức Anh'],['Green Smash','Hoàng Nam','Quốc Bảo'],['Rally Brothers','Gia Hưng','Nhật Minh'],['Thảo Điền Club','Anh Tuấn','Thành Long'],['Golden Paddles','Hải Đăng','Trung Kiên'],['The Dinkers','Bảo Long','Minh Khang'],['Saigon Spin','Việt Hoàng','Duy Khánh']];const c={id:uid(),name:'Đôi nam',type:'double',format:'groups',bestOf:1,groupSize:4,qualifiers:2,teams:names.map((n,i)=>({id:uid(),name:n[0],players:n.slice(1).map(name=>({name,level:'3.5'})),seed:i<2?i+1:null})),matches:[],groups:[]};draw(c);for(const m of c.matches.slice(0,4))score(c,m.id,[m.round%2?[11,7]:[8,11]]);const w={id:uid(),name:'Đôi nam nữ',type:'double',format:'knockout',bestOf:1,groupSize:4,qualifiers:2,teams:[['Dink & Drive','Linh Chi','Đức Minh'],['Double Joy','Thảo Vy','Quang Vinh'],['Match Point','Ngọc Anh','Hoàng Phúc'],['Happy Rally','Thanh Hà','Bảo An']].map((n,i)=>({id:uid(),name:n[0],players:n.slice(1).map(name=>({name,level:'3.0'})),seed:i===0?1:null})),matches:[],groups:[]};draw(w);d.categories=[c,w];return validateData(d);}
