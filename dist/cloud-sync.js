import {t as tr} from './i18n.js';
import {emptyLibrary,validateLibrary} from './tournaments.js';
import {uid} from './engine.js';

const stable=value=>value&&typeof value==='object'?Array.isArray(value)?value.map(stable):Object.fromEntries(Object.keys(value).sort().map(k=>[k,stable(value[k])])):value;
export const same=(a,b)=>JSON.stringify(stable(a))===JSON.stringify(stable(b));
export function cloudLibrary(library){
 const copy=validateLibrary(structuredClone(library));
 copy.tournaments=copy.tournaments.filter(t=>!t.demo).sort((a,b)=>a.id.localeCompare(b.id));
 copy.activeId=null;return copy;
}
export const cloudPayload=library=>JSON.stringify(stable(cloudLibrary(library)));
export function mergeCloud(local,remote,base=emptyLibrary()){
 local=cloudLibrary(local);remote=cloudLibrary(remote);base=cloudLibrary(base);
 const maps=[local,remote,base].map(l=>new Map(l.tournaments.map(t=>[t.id,t]))),result=emptyLibrary();let conflicts=0;
 const ids=new Set([...maps[0].keys(),...maps[1].keys(),...maps[2].keys()]);
 const occupied=new Set(ids);
 for(const id of ids){
  const [l,r,b]=maps.map(m=>m.get(id));let chosen;
  if(same(l,r))chosen=l;
  else if(same(l,b))chosen=r;
  else if(same(r,b))chosen=l;
  else{
   conflicts++;chosen=r||l;
   if(l&&r){const copy=structuredClone(l);do{copy.id=uid();}while(occupied.has(copy.id));occupied.add(copy.id);copy.name=(copy.name.slice(0,62)+' (bản trên máy)').slice(0,80);result.tournaments.push(copy);}
  }
  if(chosen)result.tournaments.push(structuredClone(chosen));
 }
 validateLibrary(result);return {library:result,conflicts};
}
export function checkedPayload(library){
 const payload=cloudPayload(library);
 if(new TextEncoder().encode(payload).length>900000)throw Error(tr('Dữ liệu vượt giới hạn đồng bộ của bản hiện tại. Hãy sao lưu JSON.'));
 return payload;
}

// One revision covers the entire collection, including deletions. The adapter must
// compare the revision inside a server transaction, never with a blind set().
export async function syncLibrary({readLocal,applyLocal,readRemote,commitRemote,base=emptyLibrary(),acknowledge}){
 const captured=cloudLibrary(readLocal());let lastError;
 for(let attempt=0;attempt<3;attempt++){
  const remote=await readRemote(),remoteLibrary=remote?validateLibrary(JSON.parse(remote.payload)):emptyLibrary();
  const merged=mergeCloud(captured,remoteLibrary,base),payload=checkedPayload(merged.library);
  let revision;
  try{revision=await commitRemote(remote?.revision??0,payload);}catch(error){if(error.code==='REMOTE_CONFLICT'){lastError=error;continue;}throw error;}
  const current=cloudLibrary(readLocal());
  const final=same(current,captured)?merged:mergeCloud(current,merged.library,captured);
  await applyLocal(final.library);
  const time=new Date().toISOString();acknowledge({payload,revision,time});
  return {conflicts:merged.conflicts+(final===merged?0:final.conflicts),pending:cloudPayload(final.library)!==payload,time};
 }
 throw lastError||Error(tr('Dữ liệu đang thay đổi trên thiết bị khác. Hãy thử đồng bộ lại.'));
}
