// Interactive left-edge navigation only on screens with an explicit Back button.
export function setupEdgeBack({previous,onBack}){
 let gesture=null,preview=null,current=null,animation=null;
 const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const clean=()=>{animation?.cancel();animation=null;preview?.remove();preview=null;if(current){current.style.transform='';current.classList.remove('edge-current');}current=null;gesture=null;};
 const prepare=()=>{const snap=previous();if(!snap)return false;current=document.querySelector('#app');preview=document.createElement('div');preview.className='edge-preview';preview.inert=true;preview.setAttribute('aria-hidden','true');preview.innerHTML=snap.html;preview.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));document.body.append(preview);preview.querySelector('.content')?.scrollTo(0,snap.scroll);current.classList.add('edge-current');return true;};
 const move=x=>{if(current)current.style.transform=`translate3d(${x}px,0,0)`;if(preview)preview.style.transform=`translate3d(${-innerWidth*.25+x*.25}px,0,0)`;};
 const finish=commit=>{const start=gesture?.dx||0,from=current;gesture=null;if(!from){clean();return;}
  const done=()=>{if(commit)onBack();clean();};
  if(reduce()){done();return;}
  animation=from.animate([{transform:`translate3d(${start}px,0,0)`},{transform:`translate3d(${commit?innerWidth:0}px,0,0)`}],{duration:300,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
  preview?.animate([{transform:`translate3d(${-innerWidth*.25+start*.25}px,0,0)`},{transform:`translate3d(${commit?0:-innerWidth*.25}px,0,0)`}],{duration:300,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
  animation.finished.then(done).catch(clean);
 };
 document.addEventListener('touchstart',e=>{if(animation)return;clean();if(e.touches.length!==1||document.querySelector('dialog[open]')||!document.querySelector('.account-back')||e.target.closest('input,textarea,select,[contenteditable=true]'))return;
  const p=e.touches[0];if(p.clientX>24||!prepare())return;gesture={x:p.clientX,y:p.clientY,dx:0,active:false};move(0);
 },{passive:true});
 document.addEventListener('touchmove',e=>{if(!gesture)return;if(e.touches.length!==1){finish(false);return;}const p=e.touches[0],dx=p.clientX-gesture.x,dy=Math.abs(p.clientY-gesture.y);if(!gesture.active&&(dx< -8||dy>Math.max(18,dx*.7))){clean();return;}if(dx>12&&dx>dy*1.5)gesture.active=true;if(gesture.active){if(e.cancelable)e.preventDefault();gesture.dx=Math.min(innerWidth,Math.max(0,dx));move(gesture.dx);}}, {passive:false});
 document.addEventListener('touchend',()=>{if(!gesture)return;if(!gesture.active){clean();return;}finish(gesture.dx>=Math.max(75,innerWidth*.32));},{passive:true});
 document.addEventListener('touchcancel',()=>{if(gesture)finish(false);},{passive:true});
}
