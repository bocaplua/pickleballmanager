import test from 'node:test';import assert from 'node:assert/strict';
import {createIOSAdapter} from '../mobile/ios-core.js';
function fixture(overrides={}){
 const events=[],writes=[],shares=[],deletes=[];
 const adapter=createIOSAdapter({auth:{signIn:async()=>({idToken:'test-token'}),signOut:async()=>{}},filesystem:{writeFile:async value=>{writes.push(value);return {uri:'file:///private/app/cache/backup.json'};},deleteFile:async value=>{deletes.push(value);}},share:{share:async value=>{shares.push(value);}},cache:'CACHE',encoding:'utf8',dispatch:value=>events.push(value),...overrides});
 return {adapter,events,writes,shares,deletes};
}
test('iOS Google supplies the credential for the existing Firebase JS session',async()=>{const f=fixture();await f.adapter.requestGoogleSignIn();assert.deepEqual(f.events,[{token:'test-token'}]);});
test('iOS sign-in errors and missing tokens are reported without a credential',async()=>{for(const signIn of [async()=>{throw Error('Canceled');},async()=>({})]){const f=fixture({auth:{signIn}});await f.adapter.requestGoogleSignIn();assert.ok(f.events[0].error);assert.equal(f.events[0].token,undefined);}});
test('repeated taps do not open concurrent Google sessions',async()=>{let finish,calls=0;const f=fixture({auth:{signIn:()=>{calls++;return new Promise(resolve=>finish=resolve);}}});const pending=f.adapter.requestGoogleSignIn();await f.adapter.requestGoogleSignIn();assert.equal(calls,1);finish({idToken:'one-token'});await pending;assert.equal(f.events.length,1);});
test('iOS export shares actual JSON from private cache then removes the temporary copy',async()=>{const f=fixture(),json=JSON.stringify({name:'Team A',scores:[6,4]});await f.adapter.exportJSON(json,'../../tourney.json');assert.equal(f.writes[0].data,json);assert.equal(f.writes[0].directory,'CACHE');assert.ok(!f.writes[0].path.slice(8).includes('/'));assert.deepEqual(f.shares,[{title:'Tourney',files:['file:///private/app/cache/backup.json']}]);assert.equal(f.deletes[0].path,f.writes[0].path);});
test('iOS export failure cleans up; invalid JSON creates no file',async()=>{const f=fixture({share:{share:async()=>{throw Error('Canceled');}}});await assert.rejects(f.adapter.exportJSON('{}','backup.json'),/Canceled/);assert.equal(f.deletes.length,1);await assert.rejects(f.adapter.exportJSON('{broken','backup.json'));assert.equal(f.writes.length,1);});
