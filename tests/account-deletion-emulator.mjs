// Explicitly isolated from production; invoked only via Firebase emulators:exec.
import assert from 'node:assert/strict';
import * as appSDK from 'firebase/app';
import * as authSDK from 'firebase/auth';
import * as dbSDK from 'firebase/firestore';
import {createAccountDeletion} from '../dist/account-deletion.js';

const project='demo-tourney-deletion',apps=[];
const dbHost=process.env.FIRESTORE_EMULATOR_HOST,authHost=process.env.FIREBASE_AUTH_EMULATOR_HOST;
if(!/^127\.0\.0\.1:\d+$/.test(dbHost||'')||!/^127\.0\.0\.1:\d+$/.test(authHost||''))throw Error('Local Auth and Firestore emulators required');
const [host,port]=dbHost.split(':');
function instance(name,claims){const app=appSDK.initializeApp({apiKey:'test-key',projectId:project,authDomain:project+'.invalid'},name);apps.push(app);const db=dbSDK.getFirestore(app);dbSDK.connectFirestoreEmulator(db,host,Number(port),claims?{mockUserToken:claims}:undefined);return {app,db};}
async function seed(uid){const response=await fetch(`http://${dbHost}/v1/projects/${project}/databases/(default)/documents/rallyLibraries/${uid}`,{method:'PATCH',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:JSON.stringify({fields:{payload:{stringValue:'private tournament data'},revision:{integerValue:'1'},updatedAt:{timestampValue:new Date().toISOString()}}})});assert.ok(response.ok);}
async function status(path){return (await fetch(`http://${dbHost}/v1/projects/${project}/databases/(default)/documents/${path}`,{headers:{Authorization:'Bearer owner'}})).status;}
try{
 const owner=instance('owner'),auth=authSDK.initializeAuth(owner.app,{persistence:authSDK.inMemoryPersistence});authSDK.connectAuthEmulator(auth,'http://'+authHost,{disableWarnings:true});
 const {user}=await authSDK.createUserWithEmailAndPassword(auth,'delete@example.invalid','Password-123!'),uid=user.uid;
 await seed(uid);await seed('other-user');
 const claims=seconds=>({sub:uid,user_id:uid,auth_time:Math.floor(Date.now()/1000)-seconds});
 const old=instance('old',claims(0)).db,stale=instance('stale',claims(3600)).db,attacker=instance('attacker',{sub:'attacker',user_id:'attacker',auth_time:Math.floor(Date.now()/1000)}).db;
 await assert.rejects(dbSDK.getDocFromServer(dbSDK.doc(attacker,'rallyLibraries',uid)),error=>error.code==='permission-denied');
 await assert.rejects(dbSDK.setDoc(dbSDK.doc(attacker,'rallyLibraries',uid),{payload:'unauthorized update',revision:2,updatedAt:dbSDK.serverTimestamp()}),error=>error.code==='permission-denied');
 await assert.rejects(dbSDK.deleteDoc(dbSDK.doc(attacker,'rallyLibraries',uid)),error=>error.code==='permission-denied');
 await assert.rejects(dbSDK.setDoc(dbSDK.doc(attacker,'accountDeletions',uid),{schema:1,requestedAt:dbSDK.serverTimestamp()}),error=>error.code==='permission-denied');
 await assert.rejects(dbSDK.getDocFromServer(dbSDK.doc(owner.db,'rallyLibraries','other-user')),error=>error.code==='permission-denied');
 await assert.rejects(dbSDK.getDocsFromServer(dbSDK.collection(old,'rallyLibraries')),error=>error.code==='permission-denied');
 await assert.rejects(dbSDK.setDoc(dbSDK.doc(stale,'accountDeletions',uid),{schema:1,requestedAt:dbSDK.serverTimestamp()}),error=>error.code==='permission-denied');
 await assert.rejects(dbSDK.deleteDoc(dbSDK.doc(old,'rallyLibraries',uid)),error=>error.code==='permission-denied');
 // Normal transactional sync continues before the deletion lock is created.
 await dbSDK.runTransaction(old,async transaction=>{const ref=dbSDK.doc(old,'rallyLibraries',uid),snapshot=await transaction.get(ref);transaction.set(ref,{payload:'updated tournament',revision:snapshot.data().revision+1,updatedAt:dbSDK.serverTimestamp()});});
 let cleared=false;
 const core=createAccountDeletion({sdk:{...dbSDK,...authSDK},auth,db:owner.db,clearLocal:async()=>{cleared=true;}});
 assert.deepEqual(await core.erase(user),{deleted:true});assert.ok(cleared);assert.equal(auth.currentUser,null);
 assert.equal(await status('rallyLibraries/'+uid),404);assert.equal(await status('rallyLibraries/other-user'),200);assert.equal(await status('accountDeletions/'+uid),200);
 await assert.rejects(dbSDK.setDoc(dbSDK.doc(old,'rallyLibraries',uid),{payload:'restored data',revision:1,updatedAt:dbSDK.serverTimestamp()}),error=>error.code==='permission-denied');
 await assert.rejects(dbSDK.deleteDoc(dbSDK.doc(old,'accountDeletions',uid)),error=>error.code==='permission-denied');
 await assert.rejects(authSDK.signInWithEmailAndPassword(auth,'delete@example.invalid','Password-123!'));
 console.log('PASS: real Auth/data deletion, recent login, normal sync, cross-account isolation and stale-client write blocking.');
}finally{await Promise.all(apps.map(app=>appSDK.deleteApp(app)));}
