import test from 'node:test';import assert from 'node:assert/strict';
import {categoryLabel,categoryPreset,CATEGORY_NAMES} from '../dist/category-labels.js';
import catalogs from '../dist/locales/catalogs.js';import {setLanguage} from '../dist/i18n.js';
test('legacy preset names in all supported catalogs resolve to the same language-independent category',()=>{
 for(const name of CATEGORY_NAMES){assert.equal(categoryPreset({name}),name);for(const c of Object.values(catalogs))assert.equal(categoryPreset({name:c[name]}),name);}
});
test('preset display follows language changes without modifying stored data or custom names',()=>{
 const before=globalThis.localStorage;globalThis.localStorage={setItem(){}};
 try{
  const legacy={name:'Đôi nam nữ'},custom={name:'Đôi nam',namePreset:null},free={name:'Autumn Masters <40'},snapshot=JSON.stringify([legacy,custom,free]);
  setLanguage('zh-Hans');assert.equal(categoryLabel(legacy),catalogs['zh-Hans']['Đôi nam nữ']);assert.equal(categoryLabel(custom),'Đôi nam');assert.equal(categoryLabel(free),free.name);
  setLanguage('ja');assert.equal(categoryLabel(legacy),catalogs.ja['Đôi nam nữ']);assert.equal(JSON.stringify([legacy,custom,free]),snapshot);
  setLanguage('vi');assert.equal(categoryLabel(legacy),'Đôi nam nữ');
 }finally{if(before===undefined)delete globalThis.localStorage;else globalThis.localStorage=before;}
});
