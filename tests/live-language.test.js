import test from 'node:test';import assert from 'node:assert/strict';
import * as i18n from '../dist/i18n.js';import {formats} from '../dist/engine.js';import {SPORTS,DEUCE_LABELS} from '../dist/sport-rules.js';import catalogs from '../dist/locales/catalogs.js';
test('changing language updates existing translator references, sport labels and document direction in place',()=>{
 const savedStorage=globalThis.localStorage,savedDocument=globalThis.document;const persisted=new Map();
 try{
  globalThis.localStorage={setItem:(k,v)=>persisted.set(k,v)};globalThis.document={documentElement:{},title:''};
  const translate=i18n.t,template=i18n.html,beforeRules=JSON.stringify(SPORTS.badminton.rules);
  assert.equal(i18n.setLanguage('en'),true);assert.equal(i18n.language,'en');
  assert.equal(translate('Ngôn ngữ'),catalogs.en['Ngôn ngữ']);assert.equal(formats.roundrobin,catalogs.en['Vòng tròn']);
  assert.equal(SPORTS.badminton.name,catalogs.en['Cầu lông']);assert.equal(DEUCE_LABELS.advantage,catalogs.en['Lợi điểm (Advantage)']);
  assert.equal(i18n.setLanguage('ja'),true);assert.equal(translate('Ngôn ngữ'),catalogs.ja['Ngôn ngữ']);
  assert.equal(template`<b>Ngôn ngữ</b>`,`<b>${catalogs.ja['Ngôn ngữ']}</b>`);assert.equal(SPORTS.badminton.name,catalogs.ja['Cầu lông']);
  assert.equal(i18n.setLanguage('ar'),true);assert.equal(document.documentElement.dir,'rtl');
  assert.equal(i18n.setLanguage('vi'),true);assert.equal(document.documentElement.dir,'ltr');assert.equal(translate('Ngôn ngữ'),'Ngôn ngữ');
  assert.equal(JSON.stringify(SPORTS.badminton.rules),beforeRules);assert.equal(persisted.get('tourney-language'),'vi');
 }finally{if(savedStorage===undefined)delete globalThis.localStorage;else globalThis.localStorage=savedStorage;if(savedDocument===undefined)delete globalThis.document;else globalThis.document=savedDocument;}
});
test('invalid language or failed saving does not leave a partially switched session',()=>{
 const previous=globalThis.localStorage,language=i18n.language,before=formats.roundrobin;
 try{globalThis.localStorage={setItem:()=>{throw Error('Storage unavailable');}};
  assert.equal(i18n.setLanguage('bad'),false);assert.equal(i18n.setLanguage('en'),false);assert.equal(i18n.language,language);assert.equal(formats.roundrobin,before);
 }finally{if(previous===undefined)delete globalThis.localStorage;else globalThis.localStorage=previous;}
});
