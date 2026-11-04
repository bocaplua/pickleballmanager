import {t as tr} from './i18n.js';
import {firebaseConfig,googleWebClientId} from './firebase-config.js';
import {emptyLibrary,validateLibrary} from './tournaments.js';
import {cloudPayload,syncLibrary} from './cloud-sync.js';
import {createAccountDeletion} from './account-deletion.js';
import {initializeAccountAuth} from './auth-runtime.js';

export function createAccount({readLocal,applyLocal,clearLocal,changed,storage=localStorage,loadSDK=()=>import('./firebase-sdk.js')}){
 const state={configured:!!firebaseConfig,user:null,status:'guest',lastSync:null,error:'',busy:false,deletionPending:false};
 let api,auth,db,stopWatch,record=null,session=0,bootPromise,remotePayload;
 const notify=()=>changed({...state});
 const metadataKey=id=>'rally-cloud-v1:'+firebaseConfig.projectId+':'+id;
 const loadMeta=id=>{try{return JSON.parse(storage.getItem(metadataKey(id)))||null;}catch{return null;}};
 const saveMeta=meta=>{record=meta;state.lastSync=meta.time;try{storage.setItem(metadataKey(state.user.uid),JSON.stringify(meta));}catch{/* Losing a baseline is safe: the next sync preserves both conflicting copies. */}};
 const requireReady=async()=>{await boot();if(!state.configured)throw Error(tr('Chưa kết nối Firebase. Đăng nhập sẽ khả dụng sau khi cấu hình dự án.'));if(!api)throw Error(state.error||tr('Chưa tải được dịch vụ tài khoản. Hãy kiểm tra kết nối.'));};
 const ref=()=>api.doc(db,'rallyLibraries',state.user.uid);
 async function googleToken(){
  const native=window.RallyAndroid||window.RallyIOS;
  if(!googleWebClientId||!native?.requestGoogleSignIn)throw Error(tr('Chưa cấu hình đăng nhập Google trên Android.'));
  return new Promise((resolve,reject)=>{
   let timer;const finish=(error,token)=>{window.removeEventListener('rally-google-result',handler);clearTimeout(timer);error?reject(error):resolve(token);};
   const handler=e=>e.detail?.token?finish(null,e.detail.token):finish(Error(e.detail?.error||tr('Đã hủy xác thực Google.')));
   window.addEventListener('rally-google-result',handler);
   timer=setTimeout(()=>finish(Error(tr('Xác thực Google đã hết thời gian chờ. Vui lòng thử lại.'))),180000);
   try{native.requestGoogleSignIn(googleWebClientId);}catch(error){finish(error);}
  });
 }
 async function boot(){
  if(bootPromise)return bootPromise;
  bootPromise=(async()=>{
   if(!firebaseConfig){state.status='unconfigured';notify();return;}
   try{
    const sdk=await loadSDK(),app=sdk,a=sdk,f=sdk;
    api=sdk;const instance=app.initializeApp(firebaseConfig);auth=initializeAccountAuth(a,instance,!!window.RallyIOS);db=f.getFirestore(instance);
    a.onAuthStateChanged(auth,user=>{
     if(user&&state.user?.uid===user.uid){state.user=user;notify();return;}
     session++;stopWatch?.();remotePayload=undefined;record=user?loadMeta(user.uid):null;
     state.deletionPending=false;state.user=user;state.lastSync=record?.time||null;state.status=user?'pending':'guest';state.error='';notify();
     if(user){const generation=session;const stopLibrary=f.onSnapshot(ref(),{includeMetadataChanges:true},snap=>{
      if(generation!==session||state.busy||state.deletionPending||snap.metadata.fromCache)return;
      try{const remote=snap.exists()?snap.data():null;if(remote)validateLibrary(JSON.parse(remote.payload));remotePayload=remote?.payload;state.status=remotePayload===cloudPayload(readLocal())?'synced':'pending';if(state.status==='synced'&&record?.revision!==remote.revision)saveMeta({payload:remote.payload,revision:remote.revision,time:remote.updatedAt?.toDate?.().toISOString()||new Date().toISOString()});notify();}
      catch{state.status='error';state.error=tr('Bản đồng bộ chưa đọc được. Dữ liệu trên máy vẫn được giữ.');notify();}
     },()=>{if(generation!==session||state.busy||state.deletionPending)return;state.status='error';state.error=tr('Chưa đọc được dữ liệu đám mây. Kiểm tra kết nối và quyền Firestore.');notify();});const stopDeletion=f.onSnapshot(f.doc(db,'accountDeletions',user.uid),snap=>{if(generation!==session||state.busy||!snap.exists())return;state.deletionPending=true;state.status='error';state.error=tr('Tài khoản đang được xóa. Hãy hoàn tất xóa tài khoản để tiếp tục.');notify();},()=>{});stopWatch=()=>{stopLibrary();stopDeletion();};
      // Run after Auth boot completes, including a restored login session.
      queueMicrotask(()=>{if(generation===session&&!state.deletionPending)account.sync().catch(()=>{});});
     }
    });
   }catch{state.status='error';state.error=tr('Không kết nối được dịch vụ tài khoản. Hãy thử lại khi có mạng.');notify();}
  })();return bootPromise;
 }
 const account={state,boot,
  async login(email,password){await requireReady();await api.signInWithEmailAndPassword(auth,email,password);},
  async register(name,email,password){await requireReady();const result=await api.createUserWithEmailAndPassword(auth,email,password);await api.updateProfile(result.user,{displayName:name});state.user=result.user;notify();let verificationSent=false;try{await api.sendEmailVerification(result.user);verificationSent=true;}catch{state.error=tr('Đã tạo tài khoản nhưng chưa gửi được email xác minh.');notify();}return {verificationSent};},
  async google(){await requireReady();if(window.RallyAndroid||window.RallyIOS){await api.signInWithCredential(auth,api.GoogleAuthProvider.credential(await googleToken()));}else await api.signInWithPopup(auth,new api.GoogleAuthProvider());},
  async deleteAccount({password='',provider}={}){
   await requireReady();if(state.busy)throw Error(tr('Đang xử lý dữ liệu. Vui lòng chờ.'));
   const user=auth.currentUser;if(!user)throw Error(tr('Vui lòng đăng nhập trước khi xóa tài khoản.'));
   const providers=user.providerData.map(value=>value.providerId);
   if(!providers.includes(provider))throw Error(tr('Chọn phương thức xác thực của tài khoản này.'));
   state.busy=true;state.error='';notify();
   try{
    if(provider==='password'){if(!password)throw Error(tr('Nhập mật khẩu để xác nhận.'));await api.reauthenticateWithCredential(user,api.EmailAuthProvider.credential(user.email,password));}
    else if(provider==='google.com'){if(window.RallyAndroid||window.RallyIOS)await api.reauthenticateWithCredential(user,api.GoogleAuthProvider.credential(await googleToken()));else await api.reauthenticateWithPopup(user,new api.GoogleAuthProvider());}
    else throw Error(tr('Phương thức xác thực này chưa được hỗ trợ.'));
    const core=createAccountDeletion({sdk:api,auth,db,onLocked:()=>{state.deletionPending=true;notify();},clearLocal:async()=>{
     if(!clearLocal)throw Error(tr('Chưa thể xóa dữ liệu trên thiết bị.'));
     await clearLocal();storage.removeItem(metadataKey(user.uid));
    }});
    const result=await core.erase(user);record=null;remotePayload=undefined;
    try{(window.RallyAndroid||window.RallyIOS)?.clearGoogleSignIn?.();}catch{}
    return result;
   }catch(error){state.error=accountError(error);throw error;}finally{state.busy=false;notify();}
  },
  async reset(email){await requireReady();await api.sendPasswordResetEmail(auth,email);},
  async logout(){await requireReady();if(state.busy)throw Error(tr('Đang đồng bộ. Vui lòng chờ hoàn tất.'));await api.signOut(auth);(window.RallyAndroid||window.RallyIOS)?.clearGoogleSignIn?.();},
  localChanged(){if(state.user&&!state.busy&&!state.deletionPending){state.status=navigator.onLine&&remotePayload===cloudPayload(readLocal())?'synced':'pending';notify();}},
  async sync(){
   await requireReady();if(!state.user)throw Error(tr('Đăng nhập để đồng bộ dữ liệu.'));if(state.deletionPending)throw Error(tr('Tài khoản đang được xóa. Không thể đồng bộ thêm dữ liệu.'));if(state.busy)return;
   const generation=session;state.busy=true;state.status='syncing';state.error='';notify();
   const check=()=>{if(generation!==session)throw Error(tr('Tài khoản đã thay đổi. Hãy đồng bộ lại.'));};
   try{
    const result=await syncLibrary({readLocal,applyLocal:async value=>{check();await applyLocal(value);},base:record?.payload?validateLibrary(JSON.parse(record.payload)):emptyLibrary(),
     readRemote:async()=>{check();const snap=await api.getDocFromServer(ref());return snap.exists()?snap.data():null;},
     commitRemote:async(expected,payload)=>{check();return api.runTransaction(db,async transaction=>{check();const reference=ref(),snap=await transaction.get(reference),revision=snap.exists()?snap.data().revision:0;if(revision!==expected){const e=Error(tr('Dữ liệu đã đổi trên thiết bị khác.'));e.code='REMOTE_CONFLICT';throw e;}transaction.set(reference,{payload,revision:revision+1,updatedAt:api.serverTimestamp()});return revision+1;});},
     acknowledge:meta=>{check();remotePayload=meta.payload;saveMeta(meta);}});
    state.status=result.pending?'pending':'synced';return result;
   }catch(error){state.status='error';state.error=error.message;throw error;}finally{state.busy=false;notify();}
  }
 };
 return account;
}

export function accountError(error){
 const messages={'auth/requires-recent-login':tr('Vui lòng xác thực lại tài khoản trước khi xóa.'),'auth/user-mismatch':tr('Tài khoản xác thực không khớp. Hãy chọn đúng tài khoản đang đăng nhập.'),'auth/wrong-password':tr('Mật khẩu chưa đúng.'),'permission-denied':tr('Chưa có quyền thực hiện. Kiểm tra quyền dữ liệu của tài khoản.'),'auth/invalid-credential':tr('Email hoặc mật khẩu chưa đúng.'),'auth/email-already-in-use':tr('Email này đã được đăng ký.'),'auth/invalid-email':tr('Email chưa hợp lệ.'),'auth/weak-password':tr('Mật khẩu chưa đủ mạnh.'),'auth/too-many-requests':tr('Bạn thử quá nhiều lần. Vui lòng thử lại sau.'),'auth/network-request-failed':tr('Không kết nối được mạng.'),'auth/popup-closed-by-user':tr('Đã hủy đăng nhập Google.'),'auth/popup-blocked':tr('Trình duyệt chặn cửa sổ đăng nhập Google.'),'auth/unauthorized-domain':tr('Tên miền này chưa được cho phép đăng nhập trong Firebase.'),'auth/operation-not-allowed':tr('Phương thức đăng nhập này chưa được bật trong Firebase.')};
 return messages[error.code]||tr(error.message)||tr('Chưa thực hiện được. Vui lòng thử lại.');
}
