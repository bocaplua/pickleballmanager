import test from 'node:test';import assert from 'node:assert/strict';
import {setupGroupDrag} from '../dist/group-drag.js';
test('pickup stays anchored to the grip and cancel removes the ghost without swapping',()=>{
 const saved=Object.fromEntries(['document','window','requestAnimationFrame','cancelAnimationFrame'].map(k=>[k,globalThis[k]]));
 const handlers={},classes=new Set();let ghost,swaps=0,captured=false;
 const row={isConnected:true,dataset:{groupTeam:'one',groupCategory:'cat'},classList:{add:x=>classes.add(x),remove:x=>classes.delete(x)},getBoundingClientRect:()=>({left:20,top:160,width:340,height:70}),closest:()=>null,
  cloneNode:()=>({style:{},setAttribute(){},querySelectorAll:()=>[],remove(){this.removed=true;}})};
 const handle={dataset:{groupDrag:'one',groupCategory:'cat'},closest:()=>row,setPointerCapture:()=>captured=true,hasPointerCapture:()=>captured,releasePointerCapture:()=>captured=false};
 try{
  globalThis.document={addEventListener:(name,fn)=>handlers[name]=fn,elementFromPoint:()=>null,body:{append:n=>ghost=n}};
  globalThis.window={addEventListener(){}};globalThis.requestAnimationFrame=()=>1;globalThis.cancelAnimationFrame=()=>{};
  setupGroupDrag({onSwap:()=>swaps++,onChoose:()=>{}});
  const event=(x,y)=>({target:{closest:()=>handle},button:0,isPrimary:true,pointerId:1,clientX:x,clientY:y,preventDefault(){}});
  handlers.pointerdown(event(320,190));handlers.pointermove(event(333,200));
  assert.equal(ghost.style.left,'33px');assert.equal(ghost.style.top,'170px');
  assert.equal(ghost.style.width,'340px');assert.equal(ghost.style.height,'70px');
  handlers.pointermove(event(290,240));assert.equal(ghost.style.left,'-10px');assert.equal(ghost.style.top,'210px');
  handlers.pointercancel();assert.equal(ghost.removed,true);assert.equal(captured,false);assert.equal(classes.size,0);assert.equal(swaps,0);
 }finally{for(const [key,value] of Object.entries(saved)){if(value===undefined)delete globalThis[key];else globalThis[key]=value;}}
});
