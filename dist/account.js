import {firebaseConfig,googleWebClientId} from './firebase-config.js';
import {emptyLibrary,validateLibrary} from './tournaments.js';
import {cloudPayload,syncLibrary} from './cloud-sync.js';

export function createAccount({readLocal,applyLocal,changed,storage=localStorage}){
 const state={configured:!!firebaseConfig,user:null,status:'guest',lastSync:null,error:'',busy:false};
 let api,auth,db,stopWatch,record=null,session=0,bootPromise,remotePayload;
 const notify=()=>changed({...state});
 const metadataKey=id=>'rally-cloud-v1:'+firebaseConfig.projectId+':'+id;
 const loadMeta=id=>{try{return JSON.parse(storage.getItem(metadataKey(id)))||null;}catch{return null;}};
 const saveMeta=meta=>{record=meta;state.lastSync=meta.time;try{storage.setItem(metadataKey(state.user.uid),JSON.stringify(meta));}catch{/* Losing a baseline is safe: the next sync preserves both conflicting copies. */}};
 const requireReady=async()=>{await boot();if(!state.configured)throw Error('Chưa kết nối Firebase. Đăng nhập sẽ khả dụng sau khi cấu hình dự án.');if(!api)throw Error(state.error||'Chưa tải được dịch vụ tài khoản. Hãy kiểm tra kết nối.');};
 const ref=()=>api.doc(db,'rallyLibraries',state.user.uid);
 async function boot(){
  if(bootPromise)return bootPromise;
  bootPromise=(async()=>{
   if(!firebaseConfig){state.status='unconfigured';notify();return;}
   try{
    const sdk=await import('./firebase-sdk.js'),app=sdk,a=sdk,f=sdk;
    api=sdk;const instance=app.initializeApp(firebaseConfig);auth=a.getAuth(instance);db=f.getFirestore(instance);
    a.onAuthStateChanged(auth,user=>{
     session++;stopWatch?.();remotePayload=undefined;record=user?loadMeta(user.uid):null;
     state.user=user;state.lastSync=record?.time||null;state.status=user?'pending':'guest';state.error='';notify();
     if(user){const generation=session;stopWatch=f.onSnapshot(ref(),{includeMetadataChanges:true},snap=>{
      if(generation!==session||state.busy||snap.metadata.fromCache)return;
      try{const remote=snap.exists()?snap.data():null;if(remote)validateLibrary(JSON.parse(remote.payload));remotePayload=remote?.payload;state.status=remotePayload===cloudPayload(readLocal())?'synced':'pending';if(state.status==='synced'&&record?.revision!==remote.revision)saveMeta({payload:remote.payload,revision:remote.revision,time:remote.updatedAt?.toDate?.().toISOString()||new Date().toISOString()});notify();}
      catch{state.status='error';state.error='Bản đồng bộ chưa đọc được. Dữ liệu trên máy vẫn được giữ.';notify();}
     },()=>{state.status='error';state.error='Chưa đọc được dữ liệu đám mây. Kiểm tra kết nối và quyền Firestore.';notify();});}
    });
   }catch{state.status='error';state.error='Không kết nối được dịch vụ tài khoản. Hãy thử lại khi có mạng.';notify();}
  })();return bootPromise;
 }
 return {state,boot,
  async login(email,password){await requireReady();await api.signInWithEmailAndPassword(auth,email,password);},
  async register(name,email,password){await requireReady();const result=await api.createUserWithEmailAndPassword(auth,email,password);await api.updateProfile(result.user,{displayName:name});state.user=result.user;notify();let verificationSent=false;try{await api.sendEmailVerification(result.user);verificationSent=true;}catch{state.error='Đã tạo tài khoản nhưng chưa gửi được email xác minh.';notify();}return {verificationSent};},
  async google(){await requireReady();if(window.RallyAndroid){if(!googleWebClientId||!window.RallyAndroid.requestGoogleSignIn)throw Error('Đăng nhập Google trên Android cần cấu hình OAuth cho ứng dụng. Bạn vẫn có thể đăng nhập bằng email.');const token=await new Promise((resolve,reject)=>{const handler=e=>{window.removeEventListener('rally-google-result',handler);e.detail?.token?resolve(e.detail.token):reject(Error(e.detail?.error||'Đã hủy đăng nhập Google.'));};window.addEventListener('rally-google-result',handler);window.RallyAndroid.requestGoogleSignIn(googleWebClientId);});await api.signInWithCredential(auth,api.GoogleAuthProvider.credential(token));}else await api.signInWithPopup(auth,new api.GoogleAuthProvider());},
  async reset(email){await requireReady();await api.sendPasswordResetEmail(auth,email);},
  async logout(){await requireReady();if(state.busy)throw Error('Đang đồng bộ. Vui lòng chờ hoàn tất.');await api.signOut(auth);window.RallyAndroid?.clearGoogleSignIn?.();},
  localChanged(){if(state.user&&!state.busy){state.status=navigator.onLine&&remotePayload===cloudPayload(readLocal())?'synced':'pending';notify();}},
  async sync(){
   await requireReady();if(!state.user)throw Error('Đăng nhập để đồng bộ dữ liệu.');if(state.busy)return;
   const generation=session;state.busy=true;state.status='syncing';state.error='';notify();
   const check=()=>{if(generation!==session)throw Error('Tài khoản đã thay đổi. Hãy đồng bộ lại.');};
   try{
    const result=await syncLibrary({readLocal,applyLocal:async value=>{check();await applyLocal(value);},base:record?.payload?validateLibrary(JSON.parse(record.payload)):emptyLibrary(),
     readRemote:async()=>{check();const snap=await api.getDocFromServer(ref());return snap.exists()?snap.data():null;},
     commitRemote:async(expected,payload)=>{check();return api.runTransaction(db,async transaction=>{check();const reference=ref(),snap=await transaction.get(reference),revision=snap.exists()?snap.data().revision:0;if(revision!==expected){const e=Error('Dữ liệu đã đổi trên thiết bị khác.');e.code='REMOTE_CONFLICT';throw e;}transaction.set(reference,{payload,revision:revision+1,updatedAt:api.serverTimestamp()});return revision+1;});},
     acknowledge:meta=>{check();remotePayload=meta.payload;saveMeta(meta);}});
    state.status=result.pending?'pending':'synced';return result;
   }catch(error){state.status='error';state.error=error.message;throw error;}finally{state.busy=false;notify();}
  }
 };
}

export function accountError(error){
 const messages={'auth/invalid-credential':'Email hoặc mật khẩu chưa đúng.','auth/email-already-in-use':'Email này đã được đăng ký.','auth/invalid-email':'Email chưa hợp lệ.','auth/weak-password':'Mật khẩu chưa đủ mạnh.','auth/too-many-requests':'Bạn thử quá nhiều lần. Vui lòng thử lại sau.','auth/network-request-failed':'Không kết nối được mạng.','auth/popup-closed-by-user':'Đã hủy đăng nhập Google.','auth/popup-blocked':'Trình duyệt chặn cửa sổ đăng nhập Google.','auth/unauthorized-domain':'Tên miền này chưa được cho phép đăng nhập trong Firebase.','auth/operation-not-allowed':'Phương thức đăng nhập này chưa được bật trong Firebase.'};
 return messages[error.code]||error.message||'Chưa thực hiện được. Vui lòng thử lại.';
}
