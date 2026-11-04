import {Capacitor,registerPlugin,SystemBars} from '@capacitor/core';
import {App} from '@capacitor/app';
import {Directory,Encoding,Filesystem} from '@capacitor/filesystem';
import {Share} from '@capacitor/share';
import {createIOSAdapter} from './ios-core.js';
if(Capacitor.isNativePlatform()&&Capacitor.getPlatform()==='ios'){
 document.body.classList.add('native-ios');
 const auth=registerPlugin('TourneyAuth');
 window.RallyIOS=createIOSAdapter({auth,filesystem:Filesystem,share:Share,cache:Directory.Cache,encoding:Encoding.UTF8,
  dispatch:detail=>window.dispatchEvent(new CustomEvent('rally-google-result',{detail}))});
 const updateBars=()=>SystemBars.setStyle({style:document.body.classList.contains('dark')?'LIGHT':'DARK'}).catch(()=>{});
 updateBars();new MutationObserver(updateBars).observe(document.body,{attributes:true,attributeFilter:['class']});
 App.addListener('appStateChange',({isActive})=>{if(isActive)window.dispatchEvent(new Event(navigator.onLine?'online':'offline'));}).catch(()=>{});
 const click=HTMLAnchorElement.prototype.click;
 HTMLAnchorElement.prototype.click=function(){
  if(!this.href.startsWith('blob:')||!this.download.endsWith('.json'))return click.call(this);
  const notify=message=>{const box=document.querySelector('#toast');if(!box)return;box.textContent=window.TourneyI18n?.t(message)||message;box.classList.add('show');clearTimeout(notify.timer);notify.timer=setTimeout(()=>box.classList.remove('show'),4200);};
  const filename=this.download;
  fetch(this.href).then(response=>response.text()).then(json=>window.RallyIOS.exportJSON(json,filename))
   .then(()=>notify('Đã xuất bản sao lưu giải.')).catch(()=>notify('Không thể tạo bản sao lưu. Vui lòng thử lại.'));
 };
}
