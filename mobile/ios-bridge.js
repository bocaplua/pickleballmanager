import {Capacitor,registerPlugin,SystemBars} from '@capacitor/core';
import {App} from '@capacitor/app';
import {AppUpdate} from '@capawesome/capacitor-app-update';
import {Directory,Encoding,Filesystem} from '@capacitor/filesystem';
import {Share} from '@capacitor/share';
import {createIOSAdapter} from './ios-core.js';
if(Capacitor.isNativePlatform()&&Capacitor.getPlatform()==='ios'){
 document.body.classList.add('native-ios');document.documentElement.classList.add('native-ios');
 const auth=registerPlugin('TourneyAuth');
 window.RallyIOS=createIOSAdapter({auth,filesystem:Filesystem,share:Share,cache:Directory.Cache,encoding:Encoding.UTF8,
  dispatch:detail=>window.dispatchEvent(new CustomEvent('rally-google-result',{detail}))});
 const updateBars=()=>{auth.setThemeMode({mode:window.TourneyTheme?.mode||'system'}).catch(()=>{});return SystemBars.setStyle({style:document.body.classList.contains('dark')?'LIGHT':'DARK'}).catch(()=>{});};
 window.addEventListener('tourney:theme',updateBars);
 const refreshInsets=async()=>{const insets=await auth.getLayoutInsets();for(const edge of ['top','right','bottom','left']){if(!Number.isFinite(insets[edge])||insets[edge]<0)throw Error('Invalid insets');document.documentElement.style.setProperty('--safe-area-inset-'+edge,insets[edge]+'px');}};
 window.tourneyRefreshInsets=()=>refreshInsets().catch(()=>{});
 window.TourneyLayoutReady=updateBars().then(refreshInsets).catch(()=>{});
 window.addEventListener('resize',window.tourneyRefreshInsets);
 window.TourneyNative={platform:'ios',support:action=>auth.support({action}),getAppInfo:()=>App.getInfo(),updates:{getAppUpdateInfo:async()=>{try{return await AppUpdate.getAppUpdateInfo({country:'vn'});}catch{return AppUpdate.getAppUpdateInfo({country:'us'});}},openAppStore:()=>auth.support({action:'store'})}};
 updateBars();new MutationObserver(updateBars).observe(document.body,{attributes:true,attributeFilter:['class']});
 App.addListener('appStateChange',({isActive})=>{if(isActive){window.dispatchEvent(new Event(navigator.onLine?'online':'offline'));window.dispatchEvent(new Event('tourney:resume'));}}).catch(()=>{});
 const click=HTMLAnchorElement.prototype.click;
 HTMLAnchorElement.prototype.click=function(){
  if(!this.href.startsWith('blob:')||!this.download.endsWith('.json'))return click.call(this);
  const notify=message=>{const box=document.querySelector('#toast');if(!box)return;box.textContent=window.TourneyI18n?.t(message)||message;box.classList.add('show');clearTimeout(notify.timer);notify.timer=setTimeout(()=>box.classList.remove('show'),4200);};
  const filename=this.download;
  fetch(this.href).then(response=>response.text()).then(json=>window.RallyIOS.exportJSON(json,filename))
   .then(()=>notify('Đã xuất bản sao lưu giải.')).catch(()=>notify('Không thể tạo bản sao lưu. Vui lòng thử lại.'));
 };
}
