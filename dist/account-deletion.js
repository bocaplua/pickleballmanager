// The immutable lock prevents older signed-in devices from restoring deleted data.
export function createAccountDeletion({sdk,auth,db,clearLocal,onLocked=()=>{}}){
 const failure=code=>Object.assign(new Error(code),{code});
 const current=user=>{if(!user||auth.currentUser?.uid!==user.uid)throw failure('auth/user-mismatch');};
 return {async erase(user){
  current(user);
  const token=await user.getIdTokenResult(true);current(user);
  const authTime=Number(token.claims?.auth_time),now=Date.now()/1000;
  if(!Number.isFinite(authTime)||now-authTime>300||authTime>now+60)throw failure('auth/requires-recent-login');
  const lock=sdk.doc(db,'accountDeletions',user.uid);
  await sdk.runTransaction(db,async transaction=>{
   current(user);const snapshot=await transaction.get(lock);current(user);
   if(!snapshot.exists())transaction.set(lock,{schema:1,requestedAt:sdk.serverTimestamp()});
  });
  current(user);onLocked();
  await sdk.deleteDoc(sdk.doc(db,'rallyLibraries',user.uid));
  current(user);await clearLocal();current(user);
  await sdk.deleteUser(user);
  return {deleted:true};
 }};
}
