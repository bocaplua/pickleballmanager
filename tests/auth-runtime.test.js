import test from 'node:test';import assert from 'node:assert/strict';
import {initializeAccountAuth} from '../dist/auth-runtime.js';
test('native iOS auth initializes without the browser popup/redirect resolver',()=>{
 const app={},auth={},indexedDB={},local={};let options;
 const sdk={indexedDBLocalPersistence:indexedDB,browserLocalPersistence:local,
  initializeAuth:(instance,config)=>{assert.equal(instance,app);options=config;return auth;},
  getAuth:()=>{throw Error('Browser resolver must not initialize on iOS');}};
 assert.equal(initializeAccountAuth(sdk,app,true),auth);
 assert.deepEqual(options,{persistence:[indexedDB,local]});
 assert.equal('popupRedirectResolver' in options,false);
});
test('web and Android preserve their existing Firebase auth initialization',()=>{
 const app={},auth={};const sdk={getAuth:instance=>{assert.equal(instance,app);return auth;},initializeAuth:()=>{throw Error('Unexpected native configuration');}};
 assert.equal(initializeAccountAuth(sdk,app,false),auth);
});
