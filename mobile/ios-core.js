// Dependency-injected bridge: native OAuth returns only a token to the existing JS Auth session.
export function createIOSAdapter({auth,filesystem,share,cache,encoding,dispatch}){
 let signingIn=false;
 return {
  async requestGoogleSignIn(){
   if(signingIn)return;signingIn=true;
   try{const result=await auth.signIn();if(!result.idToken)throw Error('Google did not return an ID token.');dispatch({token:result.idToken});}
   catch(error){dispatch({error:error.message||'Google sign-in failed.'});}
   finally{signingIn=false;}
  },
  clearGoogleSignIn(){return auth.signOut().catch(()=>{});},
  async exportJSON(json,filename){
   JSON.parse(json);
   const path=`exports/${Date.now()}-${String(filename).replace(/[^a-zA-Z0-9._-]/g,'_')}`;
   const file=await filesystem.writeFile({path,data:json,directory:cache,encoding,recursive:true});
   try{return await share.share({title:'Tourney',files:[file.uri]});}
   finally{try{await filesystem.deleteFile({path,directory:cache});}catch{}}
  }
 };
}
