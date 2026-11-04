// Pointer events work for mouse, pen and iPhone touch; only the grip blocks scrolling.
export function setupGroupDrag({onSwap,onChoose}){
 let drag=null,frame=0;
 const cleanup=()=>{
  if(!drag)return;
  cancelAnimationFrame(frame);drag.row.classList.remove('group-drag-source');
  drag.target?.classList.remove('group-drop-target');drag.ghost?.remove();
  const handle=drag.handle,id=drag.pointer;drag=null;
  if(handle.hasPointerCapture(id))handle.releasePointerCapture(id);
 };
 const locate=()=>{
  if(!drag)return;
  const row=document.elementFromPoint(drag.x,drag.y)?.closest('[data-group-team]');
  const target=row&&row!==drag.row&&row.dataset.groupCategory===drag.cat?row:null;
  if(target!==drag.target){drag.target?.classList.remove('group-drop-target');drag.target=target;target?.classList.add('group-drop-target');}
 };
 const tick=()=>{
  if(!drag?.moving)return;
  if(!drag.row.isConnected){cleanup();return;}
  const pane=drag.row.closest('.content');
  if(pane){const r=pane.getBoundingClientRect();const delta=drag.y<r.top+54?-10:drag.y>r.bottom-54?10:0;if(delta)pane.scrollTop+=delta;}
  locate();frame=requestAnimationFrame(tick);
 };
 document.addEventListener('pointerdown',e=>{
  const handle=e.target.closest('[data-group-drag]');if(!handle||e.button!==0||!e.isPrimary)return;
  cleanup();e.preventDefault();
  const row=handle.closest('[data-group-team]'),rect=row.getBoundingClientRect();
  drag={handle,row,rect,offsetX:e.clientX-rect.left,offsetY:e.clientY-rect.top,cat:handle.dataset.groupCategory,team:handle.dataset.groupDrag,pointer:e.pointerId,startX:e.clientX,startY:e.clientY,x:e.clientX,y:e.clientY,moving:false};
  handle.setPointerCapture(e.pointerId);
 });
 document.addEventListener('pointermove',e=>{
  if(!drag||drag.pointer!==e.pointerId)return;
  drag.x=e.clientX;drag.y=e.clientY;
  if(!drag.moving&&Math.hypot(drag.x-drag.startX,drag.y-drag.startY)<7)return;
  e.preventDefault();
  if(!drag.moving){
   drag.moving=true;drag.row.classList.add('group-drag-source');
   drag.ghost=drag.row.cloneNode(true);drag.ghost.className='group-team group-drag-ghost';
   drag.ghost.setAttribute('aria-hidden','true');drag.ghost.querySelectorAll('button').forEach(b=>b.tabIndex=-1);
   drag.ghost.style.width=drag.rect.width+'px';drag.ghost.style.height=drag.rect.height+'px';document.body.append(drag.ghost);tick();
  }
  drag.ghost.style.left=(drag.x-drag.offsetX)+'px';drag.ghost.style.top=(drag.y-drag.offsetY)+'px';locate();
 },{passive:false});
 document.addEventListener('pointerup',e=>{
  if(!drag||drag.pointer!==e.pointerId)return;
  const {cat,team,moving,target}=drag;cleanup();
  if(moving){if(target)onSwap(cat,team,target.dataset.groupTeam);}
  else onChoose(cat,team);
 });
 document.addEventListener('pointercancel',cleanup);
 document.addEventListener('lostpointercapture',e=>{if(drag?.pointer===e.pointerId)cleanup();});
 window.addEventListener('blur',cleanup);
 document.addEventListener('click',e=>{const handle=e.target.closest('[data-group-drag]');if(handle&&e.detail===0)onChoose(handle.dataset.groupCategory,handle.dataset.groupDrag);});
 return cleanup;
}
