export function sheetDismissed(distance,velocity){return distance>=80||distance>=35&&velocity>.6;}
export function createSheetMotion(dialog){
 const nativeClose=dialog.close.bind(dialog);let closing=false,gesture=null,motion=null,blockedUntil=0;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const compact=()=>dialog.classList.contains('compact-sheet')&&matchMedia('(max-width:700px)').matches;
 const clean=()=>{motion?.cancel();motion=null;dialog.style.transform='';dialog.classList.remove('sheet-dragging','sheet-closing');closing=false;};
 const animate=(from,to,easing,done)=>{motion?.cancel();if(reduced()){done?.();return;}motion=dialog.animate([{transform:`translate3d(0,${from}px,0)`},{transform:`translate3d(0,${to}px,0)`}],{duration:300,easing,fill:'forwards'});motion.finished.then(()=>done?.()).catch(()=>{});};
 const close=(value,swipe=false)=>{
  if(closing)return;if(!dialog.open)return;
  if(!compact()){nativeClose(value);return;}
  closing=true;dialog.classList.add('sheet-closing');
  const from=Number(dialog.dataset.sheetOffset)||0,to=innerHeight-dialog.getBoundingClientRect().top+from;
  animate(from,to,swipe?'cubic-bezier(.4,0,.2,1)':'cubic-bezier(0,0,.58,1)',()=>{nativeClose(value);clean();});
 };
 dialog.close=value=>close(value);
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 dialog.addEventListener('close',()=>{gesture=null;dialog.dataset.sheetOffset='0';clean();});
 dialog.addEventListener('touchstart',e=>{
  gesture=null;if(!compact()||closing||e.touches.length!==1||e.target.closest('input,textarea,select,[contenteditable=true],[role=tooltip],.field-help'))return;
  const scroller=e.target.closest('.modal-body');if((scroller?.scrollTop||0)>0||dialog.scrollTop>0)return;
  const p=e.touches[0];gesture={x:p.clientX,y:p.clientY,lastY:p.clientY,lastAt:performance.now(),velocity:0,dy:0,active:false};
 },{passive:true});
 dialog.addEventListener('touchmove',e=>{
  if(!gesture||e.touches.length!==1)return;const p=e.touches[0],dy=p.clientY-gesture.y,dx=Math.abs(p.clientX-gesture.x),now=performance.now();
  if(!gesture.active&&(dy<0||dx>Math.max(12,dy))){gesture=null;return;}
  if(!gesture.active&&dy<10)return;
  if(!gesture.active){motion?.cancel();gesture.active=true;dialog.classList.add('sheet-dragging');}
  if(e.cancelable)e.preventDefault();gesture.velocity=(p.clientY-gesture.lastY)/Math.max(1,now-gesture.lastAt);gesture.lastY=p.clientY;gesture.lastAt=now;gesture.dy=Math.max(0,dy);
  dialog.dataset.sheetOffset=String(gesture.dy);dialog.style.transform=`translate3d(0,${gesture.dy}px,0)`;
 },{passive:false});
 const release=cancelled=>{const g=gesture;gesture=null;if(!g?.active)return;blockedUntil=performance.now()+500;dialog.classList.remove('sheet-dragging');
  if(!cancelled&&sheetDismissed(g.dy,performance.now()-g.lastAt<100?g.velocity:0))close(undefined,true);
  else animate(g.dy,0,'cubic-bezier(.4,0,.2,1)',()=>{dialog.style.transform='';dialog.dataset.sheetOffset='0';motion?.cancel();motion=null;});
 };
 dialog.addEventListener('touchend',()=>release(false),{passive:true});dialog.addEventListener('touchcancel',()=>release(true),{passive:true});
 dialog.addEventListener('click',e=>{if(closing||performance.now()<blockedUntil){e.preventDefault();e.stopImmediatePropagation();}},true);
 return {open(){clean();dialog.dataset.sheetOffset='0';if(compact())animate(innerHeight-dialog.getBoundingClientRect().top,0,'cubic-bezier(0,0,.58,1)',()=>{motion?.cancel();motion=null;});}};
}
