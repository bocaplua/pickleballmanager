// Store-managed updates only. No account or tournament data is included.
export function createAppUpdates({api,platform,notify,confirm,canPrompt=()=>true}){
 let busy=false,ready=false,prompting=false,listener=null,offered=null;
 const unavailable=async()=>{if(await confirm('unavailable'))try{await api.openAppStore();}catch{notify('storeError');}};
 const readyPrompt=async()=>{
  ready=true;if(prompting)return;prompting=true;
  try{if(await confirm('ready')){await api.completeFlexibleUpdate();ready=false;}}
  catch{notify('failed');}finally{prompting=false;}
 };
 async function check({automatic=false}={}){
  if(busy)return;if(ready)return !automatic||canPrompt()?readyPrompt():undefined;busy=true;
  try{
   if(platform==='android'&&!listener)listener=await api.addListener('onFlexibleUpdateStateChange',s=>{if(s.installStatus===11)void readyPrompt();else if(s.installStatus===5)notify('failed');});
   const info=await api.getAppUpdateInfo();
   if(platform==='android'&&info.installStatus===11){ready=true;if(!automatic||canPrompt())await readyPrompt();return;}
   if(automatic&&!canPrompt())return;
   if(info.updateAvailability===3&&platform==='android'){await api.performImmediateUpdate();return;}
   if([1,2,3].includes(info.installStatus)){if(!automatic)notify('downloading');return;}
   if(info.updateAvailability!==2){if(!automatic){if(info.updateAvailability===1)notify('latest');else await unavailable();}return;}
   const version=String(info.availableVersionCode||info.availableVersionName||'unknown');
   if(automatic&&offered===version)return;offered=version;
   if(platform==='ios'){if(await confirm('available'))await api.openAppStore();return;}
   let result;
   if(info.flexibleUpdateAllowed)result=await api.startFlexibleUpdate();
   else if(info.immediateUpdateAllowed)result=await api.performImmediateUpdate();
   else{if(!automatic)await unavailable();return;}
   if(result?.code===0&&info.flexibleUpdateAllowed){const refreshed=await api.getAppUpdateInfo();if(refreshed.installStatus===11)await readyPrompt();else if(!automatic)notify('downloading');}
   else if(result?.code!==0&&result?.code!==1&&!automatic)notify('failed');
  }catch{if(!automatic)await unavailable();}finally{busy=false;}
 }
 return {check,get busy(){return busy;}};
}
