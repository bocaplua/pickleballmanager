import {t as tr} from './i18n.js';
import {onboardingText as copy} from './onboarding-copy.js';
const KEY='tourney-onboarding-v1';
export function setupOnboarding({navigate,hasTournament,isNew,icon}){
 let welcome=null,coach=null,spot=null,index=0,frame=0,observer=null,returnFocus=null;
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const seen=()=>{try{return localStorage.getItem(KEY)==='done';}catch{return true;}};
 const mark=()=>{try{localStorage.setItem(KEY,'done');}catch{}};
 const steps=[
  {page:'overview',title:'Tạo giải mới',body:'Bắt đầu giải đấu đầu tiên',target:'[data-action="new"]',ic:'trophy'},
  {page:'teams',title:'Thêm nội dung thi đấu',body:'Bấm + để thêm nội dung thi đấu đầu tiên.',target:'[data-action="add-category"]',ic:'layers'},
  {page:'roster',title:'Đội & VĐV',body:'Thêm đội thi đấu',target:'[data-action="team-add"]',ic:'users'},
  {page:'draw',title:'Bốc thăm & chia bảng',body:'Nhấn Bắt đầu bốc thăm để tạo bảng và toàn bộ lịch thi đấu.',target:'[data-action="draw"]',ic:'shuffle'},
  {page:'matches',title:'Nhập tỷ số',body:'Thêm đội và bốc thăm để tạo lịch đấu, hoặc xem kết quả các trận đã hoàn thành.',target:'[data-action="score"]',ic:'calendar'},
  {page:'rankings',title:'Bảng xếp hạng',body:'Bốc thăm và nhập tỷ số để bắt đầu cập nhật thứ hạng.',target:'.ranking-table,.podium,.content .panel',ic:'trophy'}
 ];
 function stop(){cancelAnimationFrame(frame);observer?.disconnect();observer=null;window.removeEventListener('resize',schedule);document.removeEventListener('scroll',schedule,true);coach?.remove();spot?.remove();coach=spot=null;mark();if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});}
 function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(position);}
 function position(){
  if(!coach)return;const mainModal=document.querySelector('#modal[open]');
  // A form belongs to the user: leave it fully usable and resume after closing.
  coach.hidden=spot.hidden=!!mainModal;if(mainModal)return;
  const step=steps[index],target=document.querySelector(step.target);
  const box=target?.getBoundingClientRect();
  if(box&&box.width&&box.height&&!target.disabled){spot.hidden=false;Object.assign(spot.style,{left:`${Math.max(2,box.left-5)}px`,top:`${Math.max(2,box.top-5)}px`,width:`${Math.min(innerWidth-4,box.width+10)}px`,height:`${box.height+10}px`});}
  else spot.hidden=true;
  const h=coach.getBoundingClientRect().height,margin=12;
  const below=box&&box.bottom+16+h<innerHeight-85;
  const above=box&&box.top-h-16>margin;
  coach.style.top=`${below?box.bottom+16:above?box.top-h-16:Math.max(margin,(innerHeight-h)/2)}px`;
 }
 function showStep(){
  const step=steps[index];navigate(hasTournament()?step.page:'overview');
  const blockedDraw=step.page==='draw'&&document.querySelector(step.target)?.disabled;
  coach.innerHTML=`<div class="tutorial-top"><span>${esc(copy('help'))} · ${index+1}/${steps.length}</span><button type="button" data-guide="skip">${esc(copy('skip'))}</button></div><h2>${icon(step.ic)}${esc(tr(step.title))}</h2><p>${esc(tr(index>0&&!hasTournament()?'Chọn một giải trên trang Tổng quan trước.':blockedDraw?'Bốc thăm đã được khóa vì đã có kết quả thi đấu.':step.body))}</p><div class="tutorial-actions"><button type="button" class="btn secondary" data-guide="back" ${index===0?'disabled':''}>${esc(copy('back'))}</button><button type="button" class="btn" data-guide="next">${esc(copy(index===steps.length-1?'done':'next'))}</button></div>`;
  document.querySelector(step.target)?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});schedule();coach.focus({preventScroll:true});
 }
 function startTour(){
  stop();returnFocus=document.activeElement;index=0;
  coach=document.createElement('section');coach.className='tutorial-coach';coach.tabIndex=-1;coach.setAttribute('role','region');coach.setAttribute('aria-label',copy('help'));
  spot=document.createElement('div');spot.className='tutorial-spot';spot.setAttribute('aria-hidden','true');document.body.append(spot,coach);
  coach.onclick=e=>{const action=e.target.closest('[data-guide]')?.dataset.guide;if(action==='skip'||action==='next'&&index===steps.length-1)return stop();if(action==='back')index=Math.max(0,index-1);else if(action==='next')index++;else return;showStep();};
  observer=new MutationObserver(schedule);observer.observe(document.querySelector('#app'),{childList:true,subtree:true});observer.observe(document.querySelector('#modal'),{attributes:true,attributeFilter:['open']});
  window.addEventListener('resize',schedule);document.addEventListener('scroll',schedule,true);showStep();
 }
 function start(){
  if(document.querySelector('dialog[open]')||welcome?.open)return;
  stop();returnFocus=document.activeElement;let slide=0;
  const slides=[{title:copy('welcome'),body:tr('Quản lý đội, bốc thăm, lịch đấu, tỷ số và xếp hạng.'),ic:'trophy'},{title:tr('Nội dung & Đội'),body:tr('Mỗi giải có dữ liệu riêng. Xuất JSON để sao lưu hoặc chuyển máy.'),ic:'users'},{title:tr('Trận đấu'),body:tr('Bốc thăm và nhập tỷ số để bắt đầu cập nhật thứ hạng.'),ic:'calendar'}];
  welcome=document.createElement('dialog');welcome.className='welcome-dialog';welcome.setAttribute('aria-labelledby','welcome-title');document.body.append(welcome);
  const paint=()=>{const s=slides[slide];welcome.innerHTML=`<div class="welcome-top"><span>Tourney</span><button type="button" data-welcome="skip">${esc(copy('skip'))}</button></div><div class="welcome-art" aria-hidden="true">${icon(s.ic)}<img src="assets/sports/pickleball.svg" alt=""><img src="assets/sports/badminton.svg" alt=""></div><div class="welcome-copy"><p class="welcome-count">${slide+1} / ${slides.length}</p><h1 id="welcome-title" tabindex="-1">${esc(s.title)}</h1><p>${esc(s.body)}</p></div><div class="welcome-dots" aria-hidden="true">${slides.map((_,i)=>`<span class="${i===slide?'active':''}"></span>`).join('')}</div><div class="welcome-actions">${slide?`<button type="button" class="btn secondary" data-welcome="back">${esc(copy('back'))}</button>`:''}<button type="button" class="btn" data-welcome="next">${esc(copy(slide===slides.length-1?'start':'next'))}</button></div>`;welcome.querySelector('h1').focus({preventScroll:true});};
  const close=()=>{mark();welcome.close();};
  welcome.onclick=e=>{const a=e.target.closest('[data-welcome]')?.dataset.welcome;if(a==='skip')close();else if(a==='back'){slide--;paint();}else if(a==='next'){if(slide===slides.length-1){close();startTour();}else{slide++;paint();}}};
  welcome.addEventListener('close',()=>{welcome?.remove();welcome=null;if(!coach&&returnFocus?.isConnected)returnFocus.focus({preventScroll:true});},{once:true});
  welcome.addEventListener('cancel',mark);welcome.showModal();paint();
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-onboarding]'))start();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&coach&&!document.querySelector('#modal[open]')){e.preventDefault();e.stopImmediatePropagation();stop();}},true);
 if(isNew&&!seen())start();
 return {start,stop};
}
