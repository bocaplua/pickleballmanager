import {t as tr} from './i18n.js';
// Keep native select values for forms; render theme-aware choices alongside them.
export function setupDropdowns(root=document){
 let nextId=0;
 const closeOthers=except=>{let closed=false;root.querySelectorAll('.app-dropdown.is-open').forEach(wrapper=>{if(wrapper===except)return;wrapper.classList.remove('is-open');wrapper.querySelector('.dropdown-options').hidden=true;wrapper.querySelector('.dropdown-trigger').setAttribute('aria-expanded','false');closed=true;});return closed;};
 if(root===document)window.TourneyCloseDropdown=()=>closeOthers(null);
 function enhance(){
  root.querySelectorAll('select:not([data-dropdown-ready])').forEach(select=>{
   select.dataset.dropdownReady='true';
   const wrapper=document.createElement('div');wrapper.className='app-dropdown';
   select.before(wrapper);wrapper.append(select);select.hidden=true;
   const trigger=document.createElement('button');trigger.type='button';trigger.className='dropdown-trigger';
   trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');
   const label=select.getAttribute('aria-label')||select.labels?.[0]?.textContent?.trim()||tr('Chọn');
   const list=document.createElement('div');list.className='dropdown-options';list.id=`dropdown-options-${++nextId}`;list.hidden=true;list.setAttribute('role','listbox');list.setAttribute('aria-label',label);
   trigger.setAttribute('aria-controls',list.id);
   wrapper.append(trigger,list);
   const close=()=>{list.hidden=true;trigger.setAttribute('aria-expanded','false');wrapper.classList.remove('is-open');};
   const refresh=()=>{
    trigger.textContent=select.selectedOptions[0]?.textContent||tr('Chọn');trigger.setAttribute('aria-label',`${label}: ${trigger.textContent}`);trigger.disabled=select.matches(':disabled');
    list.replaceChildren();
    [...select.options].forEach(option=>{
     const item=document.createElement('button');item.type='button';item.className='dropdown-option';item.setAttribute('role','option');item.setAttribute('aria-selected',String(option.selected));item.disabled=option.disabled;item.tabIndex=-1;item.textContent=option.textContent;
     item.onclick=()=>{select.value=option.value;close();refresh();trigger.focus();select.dispatchEvent(new Event('change',{bubbles:true}));};
     list.append(item);
    });
   };
   const position=()=>{const bounds=trigger.getBoundingClientRect(),container=wrapper.closest('.modal-body,.content'),frame=container?.getBoundingClientRect(),bottom=Math.min(window.innerHeight,frame?.bottom??window.innerHeight),top=Math.max(0,frame?.top??0),below=bottom-bounds.bottom-12,above=bounds.top-top-12,up=below<180&&above>below;list.style.top=up?'auto':'100%';list.style.bottom=up?'100%':'auto';list.style.maxHeight=`${Math.max(84,Math.min(240,up?above:below))}px`;};
   const open=()=>{closeOthers(wrapper);refresh();position();list.hidden=false;trigger.setAttribute('aria-expanded','true');wrapper.classList.add('is-open');list.querySelector('[aria-selected="true"]:not(:disabled)')?.focus({preventScroll:true});};
   trigger.onclick=()=>list.hidden?open():close();
   wrapper.tourneyPosition=position;
   wrapper.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!list.hidden){e.preventDefault();e.stopPropagation();close();trigger.focus();return;}
    if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
    e.preventDefault();if(list.hidden){open();return;}
    const items=[...list.querySelectorAll('button:not(:disabled)')],index=items.indexOf(document.activeElement);
    const target=e.key==='Home'?0:e.key==='End'?items.length-1:(index+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;items[target]?.focus();
   });
   wrapper.addEventListener('focusout',e=>{if(!wrapper.contains(e.relatedTarget))close();});
   select.addEventListener('change',refresh);
   select.addEventListener('change-display',refresh);
   select.labels?.forEach(label=>label.addEventListener('click',e=>{e.preventDefault();trigger.focus();}));
   refresh();
  });
 }
 root.addEventListener('click',e=>{root.querySelectorAll('.app-dropdown.is-open').forEach(wrapper=>{if(!wrapper.contains(e.target)){wrapper.classList.remove('is-open');wrapper.querySelector('.dropdown-options').hidden=true;wrapper.querySelector('.dropdown-trigger').setAttribute('aria-expanded','false');}});});
 const reposition=()=>root.querySelectorAll('.app-dropdown.is-open').forEach(wrapper=>wrapper.tourneyPosition?.());
 root.addEventListener('scroll',reposition,{capture:true,passive:true});window.addEventListener('resize',reposition);
 const observer=new MutationObserver(enhance);observer.observe(root===document?document.body:root,{childList:true,subtree:true});enhance();
}
