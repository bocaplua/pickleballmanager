'use strict';
// Restoring focus after touch navigation must not look like keyboard navigation.
// Keep normal focus semantics and a visible ring when a keyboard is actually used.
(()=>{
 const root=document.documentElement;
 root.dataset.inputMode='pointer';
 document.addEventListener('pointerdown',event=>{root.dataset.inputMode='pointer';root.dataset.pointerType=event.pointerType||'mouse'},true);
 document.addEventListener('pointerover',event=>{if(event.pointerType==='mouse')root.dataset.pointerType='mouse'},true);
 document.addEventListener('touchstart',()=>{root.dataset.pointerType='touch';root.dataset.inputMode='pointer'}, {capture:true,passive:true});
 document.addEventListener('click',event=>{if(event.detail>0)root.dataset.inputMode='pointer'},true);
 document.addEventListener('keydown',event=>{
  if(event.metaKey||event.ctrlKey||event.altKey)return;
  const editing=event.target instanceof Element&&event.target.closest('input,textarea,select,[contenteditable="true"]');
  if(event.key==='Tab'||!editing&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End','Enter',' '].includes(event.key))root.dataset.inputMode='keyboard';
 },true);
})();

// Follow keyboard geometry without undoing root or content scroll.
(()=>{
 if(!window.visualViewport)return;
 const viewport=window.visualViewport;let field=null,timer=0,keyboardFrame=0,animatedBottom=null,padded=null,originalPadding='',basePadding=0,restingScroll=0,blurTimer=0;
 const clearPadding=()=>{if(padded){padded.style.paddingBottom=originalPadding;padded=null;}};
 const editable=e=>e instanceof Element&&e.matches('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea,[contenteditable=true]');
 const place=()=>{
  if(!field?.isConnected||document.activeElement!==field)return;
  const rect=field.getBoundingClientRect();
  // Client rects use layout-viewport coordinates, including visual offsetTop.
  const visibleTop=viewport.offsetTop,visibleBottom=animatedBottom??(visibleTop+viewport.height);
  for(let parent=field.parentElement;parent&&parent!==document.body;parent=parent.parentElement){
   if(!/auto|scroll/.test(getComputedStyle(parent).overflowY))continue;
   const bounds=parent.getBoundingClientRect(),bottom=Math.min(bounds.bottom,visibleBottom)-12,top=Math.max(bounds.top,visibleTop)+12;
   // A full-height fixed editor may have no scroll range at all. Reserve only
   // the space obscured by the keyboard so its bottom fields can reach the top.
   const covered=Math.max(0,bounds.bottom-visibleBottom);
   if(padded!==parent){clearPadding();padded=parent;restingScroll=parent.scrollTop;originalPadding=parent.style.paddingBottom;basePadding=parseFloat(getComputedStyle(parent).paddingBottom)||0;}
   parent.style.paddingBottom=(basePadding+covered+(covered?12:0))+'px';
   if(rect.bottom>bottom)parent.scrollTop+=rect.bottom-bottom;
   else if(rect.top<top)parent.scrollTop-=top-rect.top;
   break;
  }
 };
 const queue=()=>{if(keyboardFrame)return;cancelAnimationFrame(timer);timer=requestAnimationFrame(place);};
 const animateKeyboard=detail=>{
  if(!(detail.width>0))return;
  const finalBottom=detail.bottom*innerWidth/detail.width;
  const closing=!!padded&&finalBottom>=padded.getBoundingClientRect().bottom-1;
  if(!closing&&(!field?.isConnected||document.activeElement!==field))return;
  clearTimeout(blurTimer);
  cancelAnimationFrame(keyboardFrame);cancelAnimationFrame(timer);
  const rect=field?.getBoundingClientRect();
  let parent=closing?padded:field.parentElement;while(parent&&parent!==document.body&&!/auto|scroll/.test(getComputedStyle(parent).overflowY))parent=parent.parentElement;
  if(!parent||parent===document.body)return;
  const bounds=parent.getBoundingClientRect(),covered=Math.max(0,bounds.bottom-finalBottom);
  if(padded!==parent){clearPadding();padded=parent;restingScroll=parent.scrollTop;originalPadding=parent.style.paddingBottom;basePadding=parseFloat(getComputedStyle(parent).paddingBottom)||0;}
  // Reserve the final scroll range before animation, then move from the very
  // first frame instead of waiting for the moving keyboard to reach the field.
  const fromPadding=parseFloat(getComputedStyle(parent).paddingBottom)||0;
  const targetPadding=basePadding+covered+(covered?12:0);
  if(!closing)parent.style.paddingBottom=targetPadding+'px';
  const from=parent.scrollTop,to=closing?Math.min(from,restingScroll):from+Math.max(0,rect.bottom-Math.min(bounds.bottom,finalBottom)+12);
  // Account for the native-to-WebView delivery time instead of starting a
  // second full-duration animation after the keyboard has already begun.
  const duration=Math.max(0,Math.min(700,detail.duration*1000));
  const elapsed=Number.isFinite(detail.startedAt)?Math.max(0,Math.min(duration,Date.now()-detail.startedAt)):0;
  const start=performance.now()-elapsed;
  animatedBottom=finalBottom;
  const paint=now=>{if(!parent.isConnected||!closing&&(!field||document.activeElement!==field)){keyboardFrame=0;animatedBottom=null;return;}
   const t=duration?Math.min(1,(now-start)/duration):1;
   // UIKit's keyboard commonly uses its fast-start curve (7), rather than
   // smoothstep's slow acceleration. Honor the standard UIKit curves too.
   const curve=Number(detail.curve??7);
   const ease=curve===3?t:curve===1?t*t*t:curve===0?(t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2):1-Math.pow(1-t,3);
   if(closing)parent.style.paddingBottom=(fromPadding+(basePadding-fromPadding)*ease)+'px';
   parent.scrollTop=from+(to-from)*ease;
   if(t<1)keyboardFrame=requestAnimationFrame(paint);else{keyboardFrame=0;animatedBottom=null;if(closing)clearPadding();else place();}
  };keyboardFrame=requestAnimationFrame(paint);
 };
 let pendingKeyboard=null;
 window.addEventListener('tourney:keyboard-frame',event=>{
  pendingKeyboard={detail:event.detail,at:performance.now()};animateKeyboard(event.detail||{});
 });
 document.addEventListener('focusin',event=>{if(editable(event.target)){field=event.target;if(pendingKeyboard&&performance.now()-pendingKeyboard.at<250)animateKeyboard(pendingKeyboard.detail);else queue();}},true);
 document.addEventListener('focusout',event=>{if(event.target===field){field=null;cancelAnimationFrame(timer);
  // Keep the scroll range while UIKit dismisses the keyboard. Removing it here
  // would clamp scrollTop immediately, before the closing animation begins.
  clearTimeout(blurTimer);blurTimer=setTimeout(()=>{if(!field&&!keyboardFrame)clearPadding();},800);
 }},true);
 viewport.addEventListener('resize',queue);
})();

// iOS can center an already-visible field when the keyboard opens, even in a
// non-scrolling WKWebView. Focus without exposing the field to that initial pan.
// Only intercept a first, stationary touch; preserve dragging and caret selection.
(()=>{
 if(!document.body.classList.contains('native-ios'))return;
 let touch=null;
 const editable=e=>e instanceof Element&&e.matches('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=date]):not([type=time]),textarea')&&!e.disabled&&!e.readOnly;
 document.addEventListener('touchstart',event=>{
  touch=null;if(event.touches.length!==1||!editable(event.target)||document.activeElement===event.target)return;
  const point=event.touches[0];touch={field:event.target,x:point.clientX,y:point.clientY};
 },{passive:true});
 document.addEventListener('touchend',event=>{
  const start=touch;touch=null;if(!start||event.changedTouches.length!==1||!event.cancelable)return;
  const point=event.changedTouches[0];if(Math.hypot(point.clientX-start.x,point.clientY-start.y)>8||!start.field.isConnected)return;
  event.preventDefault();const field=start.field,opacity=field.style.opacity;
  field.style.opacity='0';field.focus({preventScroll:true});
  requestAnimationFrame(()=>{field.style.opacity=opacity;});
 },{passive:false});
 document.addEventListener('touchcancel',()=>{touch=null},{passive:true});
})();
