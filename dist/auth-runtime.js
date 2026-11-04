// Native iOS uses Google OAuth through its plugin, not Firebase's browser popup resolver.
// The default getAuth() resolver can wait for a browser iframe inside WKWebView.
export function initializeAccountAuth(sdk,app,nativeIOS){
 return nativeIOS
  ? sdk.initializeAuth(app,{persistence:[sdk.indexedDBLocalPersistence,sdk.browserLocalPersistence]})
  : sdk.getAuth(app);
}
