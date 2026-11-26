import copies from './support-copy.js';
import {language} from './i18n.js';
import {createAppUpdates} from './app-updates.js';
export const supportText=key=>(copies[language]||copies.en)[key]||key;
export function setupAppSupport({notify,confirm}){
 const native=window.TourneyNative;let service=null,checking=false;
 if(native?.updates)service=createAppUpdates({api:native.updates,canPrompt:()=>!document.querySelector('dialog[open]'),platform:native.platform,notify:key=>notify(supportText(key)),confirm:key=>confirm(supportText('check'),supportText(key),supportText(key==='ready'?'restart':key==='available'?'update':'store'))});
 document.addEventListener('click',async event=>{
  const button=event.target.closest('[data-app-support]');if(!button)return;
  const action=button.dataset.appSupport;
  if(action==='check'){
   if(checking)return;checking=true;button.disabled=true;button.setAttribute('aria-busy','true');
   try{if(service)await service.check();else if(await confirm(supportText('check'),supportText('unavailable'),supportText('store')))window.open('https://play.google.com/store/apps/details?id=com.cuteapp.tourney','_blank','noopener,noreferrer');}finally{checking=false;if(button.isConnected){button.disabled=false;button.removeAttribute('aria-busy');}}
  }else try{
   if(native?.support)await native.support(action);
   else if(action==='feedback')location.href='mailto:hanguyen7286@gmail.com?subject=Tourney';
   else window.open('https://play.google.com/store/apps/details?id=com.cuteapp.tourney','_blank','noopener,noreferrer');
  }catch{notify(supportText(action==='feedback'?'emailError':'storeError'));}
 });
 const automatic=()=>{if(service)void service.check({automatic:true});};
 window.addEventListener('tourney:resume',automatic);
 // UI and native adapters are ready at setup; no persistent cache or artificial delay.
 automatic();
}
