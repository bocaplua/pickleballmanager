import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';
import {LANGUAGES,chooseLanguage,matchLanguage,createTranslator,mapMarkup} from '../dist/i18n-core.js';
import {extractCatalog} from '../scripts/i18n/catalog.mjs';
const ids=['vi','en','en-IN','zh-Hans','zh-Hant','ja','ko','th','hi','es','es-MX','fr','de','pt','pt-BR','it','ru','ar','id','ms','tr','nl','sv','pl','uk'];
test('language choices match all 25 Pocketly languages and regional variants',()=>{assert.deepEqual(LANGUAGES.map(x=>x[0]),ids);assert.equal(new Set(ids).size,25);});
test('saved choice wins; device matching handles scripts, regions and unsupported locales',()=>{
 assert.equal(chooseLanguage('ja',['vi-VN']),'ja');assert.equal(chooseLanguage(null,['zz-ZZ','fr-CA']),'fr');
 for(const [input,expected]of [['en-Latn-IN','en-IN'],['es-MX','es-MX'],['pt-Latn-BR','pt-BR'],['zh-TW','zh-Hant'],['zh-HK','zh-Hant'],['zh-Hant-MO','zh-Hant'],['zh-CN','zh-Hans'],['EN-gb','en'],['vi-VN','vi']])assert.equal(matchLanguage(input),expected);
 assert.equal(matchLanguage('<script>'),null);assert.equal(chooseLanguage('invalid',['zz']),'en');
});
test('template translation can reorder placeholders without changing user text or stored values',()=>{
 const {html}=createTranslator({'Xin chào! {0}':'Hello, {0}!','{0} thắng {1}':'{1} lost to {0}'});
 assert.equal(html`Xin chào! ${'Đăng nhập'}`,'Hello, Đăng nhập!');
 assert.equal(html`${'Khác {1}'} thắng ${'Đội A'}`,'Đội A lost to Khác {1}');
 const values={name:'Đăng nhập',players:['Khác','Hòa'],score:[6,4]};const before=JSON.stringify(values);
 html`Xin chào! ${values.name}`;assert.equal(JSON.stringify(values),before);
});
test('markup localizes only static text and accessible attributes; form values and user strings survive',()=>{
 const {html,t}=createTranslator({'Tên giải':'Tournament name','Tạo giải':'Create tournament','Tên của bạn':'Your name','Khác':'More'});
 assert.equal(html`<label>Tên giải</label><input value="${'Khác'}" placeholder="Tên của bạn"><button>Tạo giải</button>`, '<label>Tournament name</label><input value="Khác" placeholder="Your name"><button>Create tournament</button>');
 assert.equal(t('required placeholder="Tên của bạn"'),'required placeholder="Your name"');
 assert.equal(html`<b>${'&lt;script&gt; {1}'}</b>`,'<b>&lt;script&gt; {1}</b>');
 const {t:safe}=createTranslator({'Tên giải':'<b>"Name" & label</b>'});
 assert.equal(safe('<h2>Tên giải</h2>'),'<h2>&lt;b&gt;&quot;Name&quot; &amp; label&lt;/b&gt;</h2>');
});
test('Vietnamese source and missing optional strings retain whitespace and markup',()=>{
 const {html,t}=createTranslator();assert.equal(t('  Đăng nhập  '),'  Đăng nhập  ');assert.equal(html`<h2>Vòng ${2}</h2>`,'<h2>Vòng 2</h2>');
});
test('all offline catalogs cover current UI messages with identical interpolation slots',()=>{
 const keys=extractCatalog();assert.ok(keys.length>500);
 const slots=s=>(s.match(/\{\d+\}/g)||[]).sort();
 for(const id of ids.filter(id=>!['vi','en-IN','es-MX','pt-BR'].includes(id))){
  const catalog=JSON.parse(fs.readFileSync(new URL(`../dist/locales/${id}.json`,import.meta.url)));
  for(const key of keys){assert.ok(catalog[key],`${id}: ${key}`);assert.deepEqual(slots(catalog[key]),slots(key),`${id} slots: ${key}`);assert.doesNotMatch(catalog[key],/__PH\d|__I\d/);}
 }
});
