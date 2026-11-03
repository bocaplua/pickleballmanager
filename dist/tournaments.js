import {t as tr} from './i18n.js';
import {uid,validateData,demoTournament} from './engine.js';

export const LIBRARY_KEY='rally-library-v1',LEGACY_KEY='rally-v1';
export const emptyLibrary=()=>({kind:'rally-library',version:1,activeId:null,tournaments:[]});
export function validateLibrary(value){
 if(!value||value.kind!=='rally-library'||value.version!==1||!Array.isArray(value.tournaments)||value.tournaments.length>100)throw Error(tr('Danh sách giải không hợp lệ hoặc vượt quá 100 giải.'));
 const ids=new Set();for(const tournament of value.tournaments){validateData(tournament);if(ids.has(tournament.id))throw Error(tr('Danh sách có ID giải bị trùng.'));ids.add(tournament.id);}
 if(value.activeId!==null&&!ids.has(value.activeId))throw Error(tr('Giải đang chọn không có trong danh sách.'));
 return value;
}
export function readLibrary(storage){
 const raw=storage.getItem(LIBRARY_KEY),legacyRaw=storage.getItem(LEGACY_KEY);
 if(raw!==null)return {library:validateLibrary(JSON.parse(raw)),raw,legacyRaw};
 const tournament=legacyRaw!==null?validateData(JSON.parse(legacyRaw)):demoTournament();
 return {library:{...emptyLibrary(),activeId:tournament.id,tournaments:[tournament]},raw,legacyRaw};
}
export function assertFresh(storage,snapshot){
 const raw=storage.getItem(LIBRARY_KEY);
 if(raw!==snapshot.raw||(raw===null&&storage.getItem(LEGACY_KEY)!==snapshot.legacyRaw)){
  const error=Error(tr('Dữ liệu đã đổi ở tab khác. Đóng hộp thoại và tải lại trang trước khi sửa.'));error.code='STORAGE_CONFLICT';throw error;
 }
}
export function writeLibrary(storage,library,snapshot){
 assertFresh(storage,snapshot);const raw=JSON.stringify(validateLibrary(library));storage.setItem(LIBRARY_KEY,raw);return {...snapshot,raw};
}
export const activeTournament=library=>library.tournaments.find(t=>t.id===library.activeId)||null;
export function selectTournament(library,id){if(!library.tournaments.some(t=>t.id===id))throw Error(tr('Không tìm thấy giải đấu.'));library.activeId=id;return activeTournament(library);}
export function addTournament(library,tournament){
 validateData(tournament);if(library.tournaments.length>=100)throw Error(tr('Đã đạt giới hạn 100 giải.'));
 if(library.tournaments.some(t=>t.id===tournament.id))throw Error(tr('ID giải đã tồn tại.'));
 library.tournaments.push(tournament);library.activeId=tournament.id;return tournament;
}
export function removeTournament(library,id){
 if(!library.tournaments.some(t=>t.id===id))throw Error(tr('Không tìm thấy giải đấu.'));
 library.tournaments=library.tournaments.filter(t=>t.id!==id);
 if(library.activeId===id)library.activeId=library.tournaments[0]?.id??null;return library;
}
export function parseImport(value){
 if(value?.kind==='rally-library')return validateLibrary(value).tournaments;
 return [validateData(value)];
}
export function mergeImport(library,incoming,mode='copy'){
 if(!['copy','update'].includes(mode))throw Error(tr('Cách nhập dữ liệu không hợp lệ.'));
 const next=[...library.tournaments],ids=new Set(next.map(t=>t.id)),importedIds=[];
 for(const raw of incoming){
  const t=validateData(structuredClone(raw)),existing=next.findIndex(x=>x.id===t.id);
  if(existing>=0&&mode==='update')next[existing]=t;
  else{
   if(ids.has(t.id)){do{t.id=uid();}while(ids.has(t.id));t.name+=' (bản sao)';}
   ids.add(t.id);next.push(t);
  }
  importedIds.push(t.id);
 }
 if(next.length>100)throw Error(tr('Nhập dữ liệu sẽ vượt giới hạn 100 giải.'));
 library.tournaments=next;library.activeId=importedIds[0]??library.activeId;return importedIds;
}
export function tournamentSummary(t){
 const matches=t.categories.flatMap(c=>c.matches).filter(m=>m.status!=='bye'),completed=matches.filter(m=>m.status==='done').length;
 const teams=t.categories.flatMap(c=>c.teams).length;
 const complete=t.categories.length>0&&t.categories.every(c=>c.matches.length>0&&c.matches.every(m=>m.status==='done'||m.status==='bye'));
 const status=complete?'complete':completed?'ongoing':matches.length?'ready':'draft';
 return {status,teams,matches:matches.length,completed,categories:t.categories.length,progress:matches.length?Math.round(completed/matches.length*100):0};
}
